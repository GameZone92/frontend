import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  PlinkoDropContext,
  PlinkoResult,
  PlinkoRisk,
  PlinkoRound,
  PlinkoStatus,
} from '../types';
import {
  DEFAULT_RISK,
  DEFAULT_ROWS,
  MAX_ROWS,
  MIN_ROWS,
  multipliersFor,
} from '../utils/plinko';
import {
  adjustUserBalance,
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  recordFairRound,
  serverSeedsOf,
  useFairSeedStore,
} from '../../core/fair';
import { PLINKO_GAME_ID, PLINKO_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;
let activePage0Promise: Promise<{ items: PlinkoRound[]; totalPages: number } | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapBackendRoundToPlinkoRound = (apiRound: any): PlinkoRound => {
  const bet = Number(apiRound.wager_amount ?? apiRound.bet ?? 0);
  const payout = Number(apiRound.payout_amount ?? apiRound.payout ?? 0);
  const multiplier = Number(apiRound.multiplier ?? 0);
  return {
    id: String(apiRound.id),
    bet,
    rows: Number(apiRound.rows ?? DEFAULT_ROWS),
    risk: (apiRound.risk || DEFAULT_RISK) as PlinkoRisk,
    slotIndex: Number(apiRound.slot_index ?? apiRound.slotIndex ?? 0),
    multiplier,
    outcome: payout >= bet ? 'win' : 'loss',
    payout,
    timestamp: new Date(apiRound.created_at ?? apiRound.timestamp ?? Date.now()).getTime(),
    serverSeed: apiRound.server_seed ?? apiRound.serverSeed ?? null,
    serverSeedHash: apiRound.server_seed_hash ?? apiRound.serverSeedHash,
    clientSeed: apiRound.client_seed ?? apiRound.clientSeed,
    nonce: apiRound.nonce !== undefined ? Number(apiRound.nonce) : undefined,
  };
};

export interface PlinkoState {
  betInput: number;
  rows: number;
  risk: PlinkoRisk;

  status: PlinkoStatus;
  activeBalls: number;
  pendingDrops: PlinkoDropContext[];

  lastResult: PlinkoResult | null;
  history: PlinkoRound[];
  demoHistory: PlinkoRound[];
  error: string | null;

  setBetInput: (v: number) => void;
  setRows: (r: number) => void;
  setRisk: (r: PlinkoRisk) => void;
  drop: () => Promise<boolean>;
  consumeDrops: () => PlinkoDropContext[];
  settleBall: (ctx: PlinkoDropContext, slotIndex: number) => void;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: PlinkoRound[]; totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

export const usePlinkoStore = create<PlinkoState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,
        rows: DEFAULT_ROWS,
        risk: DEFAULT_RISK,

        status: 'idle',
        activeBalls: 0,
        pendingDrops: [],

        lastResult: null,
        history: [],
        demoHistory: [],
        error: null,

        clearDemoSession: () => set({ demoHistory: [] }),

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)), error: null }),

        setRows: (r) => {
          if (get().activeBalls > 0) return;
          const clamped = Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.round(r)));
          set({ rows: clamped, error: null });
        },

        setRisk: (r) => {
          if (get().activeBalls > 0) return;
          set({ risk: r, error: null });
        },

        drop: async () => {
          const s = get();
          if (s.betInput <= 0) return false;
          set({ error: null });

          const isDemo = isDemoSession();

          // 1. In demo mode: deduct from demo wallet and proceed locally
          if (isDemo) {
            const ok = getPlatform().wallet.deduct(s.betInput);
            if (!ok) {
              set({ error: 'Insufficient demo balance' });
              return false;
            }

            const fair = beginFairRound(PLINKO_GAME_ID);
            const ctx: PlinkoDropContext = {
              bet: s.betInput,
              rows: s.rows,
              risk: s.risk,
              random: fair.random,
              seeds: fair.seeds,
            };

            set({
              activeBalls: s.activeBalls + 1,
              status: 'dropping',
              pendingDrops: [...s.pendingDrops, ctx],
              error: null,
            });
            return true;
          }

          if (isDemoSession()) {
            const fair = beginFairRound(PLINKO_GAME_ID);
            const ctx: PlinkoDropContext = {
              roundId: uid(),
              bet: s.betInput,
              rows: s.rows,
              risk: s.risk,
              random: fair.random,
              seeds: fair.seeds,
            };
            set({
              activeBalls: s.activeBalls + 1,
              status: 'dropping',
              pendingDrops: [...s.pendingDrops, ctx],
              error: null,
            });
            return true;
          }

          // 2. In real mode: check session auth
          if (!getPlatform().session.hasUser()) {
            return false;
          }

          // Optimistically deduct the bet amount from user balance
          const ok = getPlatform().wallet.deduct(s.betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return false;
          }

          try {
            const clientSeed = useFairSeedStore.getState().clientSeed;
            const response = await getPlatform().api.post('/plinko/play', {
              wagerAmount: s.betInput,
              clientSeed,
              rows: s.rows,
              risk: s.risk,
            });

            const resData = response.data;
            if (!resData || (!resData.success && !resData.data)) {
              throw new Error(resData?.error || resData?.message || 'Plinko drop failed');
            }

            const data = resData.data;
            const payout = Number(data.result?.payout ?? 0);
            const roundData = data.round || {};
            const fairnessData = data.fairness || {};
            const roundId = String(roundData.id || uid());

            beginServerFairRound(PLINKO_GAME_ID, roundId);

            const serverSeedHash = fairnessData.serverSeedHash || roundData.server_seed_hash;
            const activeClientSeed = fairnessData.clientSeed || roundData.client_seed || clientSeed;
            const nonce =
              fairnessData.nonce !== undefined
                ? Number(fairnessData.nonce)
                : Number(roundData.nonce ?? 0);
            // Server seed is kept confidential/null while active
            const serverSeed = fairnessData.serverSeed ?? roundData.server_seed ?? null;

            const seeds =
              serverSeedsOf(fairnessData, roundData) ||
              (serverSeedHash && activeClientSeed
                ? {
                    serverSeedHash,
                    serverSeed,
                    clientSeed: activeClientSeed,
                    nonce,
                    source: 'server' as const,
                  }
                : null);

            const ctx: PlinkoDropContext = {
              roundId,
              bet: s.betInput,
              rows: s.rows,
              risk: s.risk,
              seeds,
              serverSeed,
              serverSeedHash,
              clientSeed: activeClientSeed,
              nonce,
              backendPath: data.result?.path,
              backendSlot: data.result?.slotIndex,
              backendMultiplier: data.result?.multiplier,
              backendPayout: payout,
              serverBalance:
                data.wallet?.balance != null ? Number(data.wallet.balance) : undefined,
            };

            set({
              activeBalls: s.activeBalls + 1,
              status: 'dropping',
              pendingDrops: [...s.pendingDrops, ctx],
              error: null,
            });
            return true;
          } catch (error: any) {
            // Revert optimistic deduction if server call failed
            adjustUserBalance(s.betInput);
            const errMsg =
              error.response?.data?.message ||
              error.response?.data?.error ||
              error.message ||
              'Plinko drop failed';
            console.error('Plinko drop failed:', error);
            set({ error: errMsg });
            return false;
          }
        },

        consumeDrops: () => {
          const drops = get().pendingDrops;
          if (drops.length === 0) return [];
          set({ pendingDrops: [] });
          return drops;
        },

        settleBall: (ctx, slotIndex) => {
          // If in real mode, use backend context. If in demo, use local physics math
          const multipliers = multipliersFor(ctx.risk, ctx.rows);
          const clampedIdx =
            ctx.backendSlot ?? Math.max(0, Math.min(multipliers.length - 1, slotIndex));
          const multiplier = ctx.backendMultiplier ?? multipliers[clampedIdx];
          const payout = ctx.backendPayout ?? round2(ctx.bet * multiplier);

          if (ctx.backendPayout === undefined) {
            // Demo mode: credit wallet locally
            if (payout > 0) getPlatform().wallet.credit(payout);
          } else {
            // Real money mode:
            // The backend already processed deduct + payout in DB.
            // On the client, we optimistically deducted `bet` in `drop()`.
            // Now add the payout to the client's balance so user sees their winnings upon landing.
            if (payout > 0) {
              adjustUserBalance(payout);
            }
            // If this is the last in-flight ball, sync precisely with server's confirmed balance
            const s = get();
            if (s.activeBalls <= 1 && ctx.serverBalance != null) {
              syncUserBalance(ctx.serverBalance);
            }
          }

          const roundId = ctx.roundId || uid();
          const serverSeed = ctx.serverSeed ?? ctx.seeds?.serverSeed ?? null;
          const serverSeedHash = ctx.serverSeedHash ?? ctx.seeds?.serverSeedHash;
          const clientSeed = ctx.clientSeed ?? ctx.seeds?.clientSeed;
          const nonce = ctx.nonce ?? ctx.seeds?.nonce;

          const round: PlinkoRound = {
            id: roundId,
            bet: ctx.bet,
            rows: ctx.rows,
            risk: ctx.risk,
            slotIndex: clampedIdx,
            multiplier,
            outcome: payout >= ctx.bet ? 'win' : 'loss',
            payout,
            timestamp: Date.now(),
            serverSeed,
            serverSeedHash,
            clientSeed,
            nonce,
          };

          const seeds =
            ctx.seeds ??
            (serverSeedHash && clientSeed
              ? {
                  serverSeedHash,
                  serverSeed,
                  clientSeed,
                  nonce: nonce ?? 0,
                  source: (serverSeed ? 'local' : 'server') as 'local' | 'server',
                }
              : null);

          recordFairRound({
            gameId: PLINKO_GAME_ID,
            gameName: PLINKO_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: round.multiplier,
            payout: round.payout,
            outcome: round.outcome,
            timestamp: round.timestamp,
            result: { rows: round.rows, risk: round.risk, slotIndex: round.slotIndex },
            seeds,
          });

          const s = get();
          const newActiveBalls = Math.max(0, s.activeBalls - 1);
          const isDemo = ctx.backendPayout === undefined;
          set({
            activeBalls: newActiveBalls,
            status: newActiveBalls > 0 ? 'dropping' : 'idle',
            lastResult: {
              kind: payout >= ctx.bet ? 'win' : 'loss',
              bet: ctx.bet,
              multiplier,
              payout,
              slotIndex: clampedIdx,
              rows: ctx.rows,
              risk: ctx.risk,
            },
            ...(isDemo
              ? { demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [round, ...s.history].slice(0, HISTORY_SIZE) }),
          });
        },

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const res = await getPlatform().api.get(`/plinko/history?limit=10&page=${pageIndex + 1}`);
              const data = res.data?.data;
              const rounds = data?.items || data?.rounds;
              if (res.data?.success && Array.isArray(rounds)) {
                const mapped = rounds.map(mapBackendRoundToPlinkoRound);
                if (pageIndex === 0) {
                  set({ history: mapped });
                }
                return {
                  items: mapped,
                  totalPages: Number(data.pagination?.totalPages ?? data.totalPages ?? 1),
                };
              }
              return null;
            } catch (error) {
              console.error('Failed to fetch plinko history page:', error);
              return null;
            } finally {
              if (pageIndex === 0) activePage0Promise = null;
            }
          })();

          if (pageIndex === 0) {
            activePage0Promise = promise;
          }

          return promise;
        },

        reset: () =>
          set({
            status: 'idle',
            activeBalls: 0,
            pendingDrops: [],
            lastResult: null,
          }),
      }),
      {
        name: 'winpeer-plinko-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          rows: s.rows,
          risk: s.risk,
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = usePlinkoStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  } else {
    usePlinkoStore.setState({ history: [] });
  }
}, PLINKO_GAME_ID);

