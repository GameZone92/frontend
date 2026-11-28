import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  ScratchCell,
  ScratchResult,
  ScratchRound,
  ScratchStatus,
} from '../types';
import { generateCard, resolveCard } from '../utils/scratch';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
  adjustUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  recordFairRound,
  serverSeedsOf,
  type FairSeedInfo,
} from '../../core/fair';
import { SCRATCH_GAME_ID, SCRATCH_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;

/** Seeds of the card being scratched, for the snapshot recorded when it settles. */
let cardFairSeeds: FairSeedInfo | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

const mapApiToRound = (data: any): ScratchRound => ({
  id: data.id,
  bet: Number(data.bet ?? data.wager_amount ?? 0),
  multiplier: Number(data.multiplier ?? 0),
  outcome: data.winSymbol ? 'win' : 'loss',
  payout: Number(data.payout ?? data.payout_amount ?? 0),
  winSymbol: data.winSymbol || data.win_symbol,
  cells: Array.isArray(data.cells) ? data.cells.map((c: any) => c.symbol ?? c) : undefined,
  timestamp: new Date(data.timestamp || data.created_at || data.createdAt).getTime(),
  serverSeed: data.serverSeed || data.server_seed,
  serverSeedHash: data.serverSeedHash || data.server_seed_hash,
  clientSeed: data.clientSeed || data.client_seed,
  nonce: data.nonce !== undefined ? Number(data.nonce) : undefined,
});

export interface ScratchState {
  betInput: number;

  status: ScratchStatus;
  bet: number;
  cells: ScratchCell[];

  lastResult: ScratchResult | null;
  history: ScratchRound[];
  demoHistory: ScratchRound[];

  isRequesting: boolean;
  error: string | null;

  apiPendingRound: ScratchRound | null;
  apiPendingResult: ScratchResult | null;
  apiFinalBalance: number | null;

  setBetInput: (v: number) => void;
  buyCard: () => Promise<void>;
  scratchCell: (index: number) => void;
  revealAll: () => void;
  fetchHistory: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: ScratchRound[], totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

let activePage0Promise: Promise<any> | null = null;

export const useScratchStore = create<ScratchState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const settle = (cells: ScratchCell[]) => {
          const s = get();

          const isDemo = isDemoSession();
          if (isDemo) {
            const { winSymbol, multiplier } = resolveCard(cells);
            const payout = round2(s.bet * multiplier);
            const symbols = cells.map((c) => c.symbol);

            if (payout > 0) getPlatform().wallet.credit(payout);

            const round: ScratchRound = {
              id: uid(),
              bet: s.bet,
              multiplier,
              outcome: winSymbol ? 'win' : 'loss',
              payout,
              winSymbol,
              timestamp: Date.now(),
              cells: symbols,
              serverSeed: cardFairSeeds?.serverSeed ?? undefined,
              serverSeedHash: cardFairSeeds?.serverSeedHash,
              clientSeed: cardFairSeeds?.clientSeed,
              nonce: cardFairSeeds?.nonce,
            };

            recordFairRound({
              gameId: SCRATCH_GAME_ID,
              gameName: SCRATCH_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier,
              payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: { cells: symbols, winSymbol },
              seeds: cardFairSeeds,
            });
            cardFairSeeds = null;

            set({
              status: 'resolved',
              lastResult: {
                kind: winSymbol ? 'win' : 'loss',
                bet: s.bet,
                payout,
                multiplier,
                winSymbol,
              },
              demoHistory: [round, ...s.demoHistory].slice(0, 50),
            });
            return;
          }

          // Real API Settle
          if (s.apiFinalBalance !== null) syncUserBalance(s.apiFinalBalance);

          if (s.apiPendingRound) {
            recordFairRound({
              gameId: SCRATCH_GAME_ID,
              gameName: SCRATCH_GAME_NAME,
              id: s.apiPendingRound.id,
              bet: s.apiPendingRound.bet,
              multiplier: s.apiPendingRound.multiplier,
              payout: s.apiPendingRound.payout,
              outcome: s.apiPendingRound.outcome,
              timestamp: s.apiPendingRound.timestamp,
              result: { cells: s.apiPendingRound.cells ?? [], winSymbol: s.apiPendingRound.winSymbol },
              seeds: cardFairSeeds,
            });
            cardFairSeeds = null;
          }

          set({
            status: 'resolved',
            lastResult: s.apiPendingResult,
            history: s.apiPendingRound
              ? [s.apiPendingRound, ...s.history].slice(0, HISTORY_SIZE)
              : s.history,
            apiPendingRound: null,
            apiPendingResult: null,
            apiFinalBalance: null,
          });
        };

        return {
          betInput: 10,

          status: 'idle',
          bet: 0,
          cells: [],

          lastResult: null,
          history: [],
          demoHistory: [],

          isRequesting: false,
          error: null,

          clearDemoSession: () => set({ demoHistory: [] }),

          apiPendingRound: null,
          apiPendingResult: null,
          apiFinalBalance: null,

          setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

          buyCard: async () => {
            const s = get();
            if (s.status === 'scratching' || s.isRequesting) return;
            if (s.betInput <= 0) return;

            const isDemo = isDemoSession();
            if (isDemo) {
              const ok = getPlatform().wallet.deduct(s.betInput);
              if (!ok) {
                set({ error: 'Insufficient balance' });
                return;
              }
              const fair = beginFairRound(SCRATCH_GAME_ID);
              cardFairSeeds = fair.seeds;
              set({
                status: 'scratching',
                bet: s.betInput,
                cells: generateCard(fair.random),
                lastResult: null,
                error: null,
              });
              return;
            }

            set({ isRequesting: true, error: null });

            // Optimistic deduction
            const ok = getPlatform().wallet.deduct(s.betInput);
            if (!ok) {
              set({ isRequesting: false, error: 'Insufficient balance' });
              return;
            }

            try {
              const response = await getPlatform().api.post('/scratch/play', {
                wagerAmount: s.betInput,
                clientSeed: uid(),
              });

              if (!response.data.success) {
                throw new Error(response.data.message || 'Scratch request failed.');
              }

              const { round: roundData, result: apiResult, wallet: walletData, fairness: fairnessData } = response.data.data;
              const round = mapApiToRound(roundData);
              beginServerFairRound(SCRATCH_GAME_ID, String(roundData.id));
              cardFairSeeds = serverSeedsOf(fairnessData, roundData);

              set({
                status: 'scratching',
                bet: s.betInput,
                cells: roundData.cells,
                lastResult: null,
                isRequesting: false,
                apiPendingRound: round,
                apiPendingResult: {
                  kind: apiResult.kind,
                  bet: Number(apiResult.bet),
                  payout: Number(apiResult.payout),
                  multiplier: Number(apiResult.multiplier),
                  winSymbol: apiResult.winSymbol,
                },
                apiFinalBalance: Number(walletData.balance),
              });
            } catch (err: any) {
              // Revert optimistic deduction
              adjustUserBalance(s.betInput);

              const errMsg = err.response?.data?.message || err.message || 'An error occurred placing bet.';
              set({
                status: 'idle',
                isRequesting: false,
                error: errMsg,
              });
            }
          },

          scratchCell: (index) => {
            const s = get();
            if (s.status !== 'scratching') return;
            const cell = s.cells[index];
            if (!cell || cell.revealed) return;

            const nextCells = s.cells.map((c, i) =>
              i === index ? { ...c, revealed: true } : c,
            );
            set({ cells: nextCells });

            if (nextCells.every((c) => c.revealed)) settle(nextCells);
          },

          revealAll: () => {
            const s = get();
            if (s.status !== 'scratching') return;
            if (s.cells.length === 0) return;

            const nextCells = s.cells.map((c) => ({ ...c, revealed: true }));
            set({ cells: nextCells });
            settle(nextCells);
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await getPlatform().api.get(`/scratch/history?limit=10&page=${pageIndex + 1}`);
                if (response.data.success && response.data.data?.rounds) {
                  const mapped = response.data.data.rounds.map(mapApiToRound);
                  if (pageIndex === 0) {
                    set({ history: mapped });
                  }
                  return {
                    items: mapped,
                    totalPages: response.data.data.totalPages,
                  };
                }
              } catch (error) {
                console.error('Failed to fetch scratch history page:', error);
              } finally {
                if (pageIndex === 0) activePage0Promise = null;
              }
              return null;
            })();

            if (pageIndex === 0) {
              activePage0Promise = promise;
            }
            return promise;
          },

          fetchHistory: async () => {
            if (isDemoSession()) return;
            const pageData = await get().fetchHistoryPage(0);
            if (pageData) {
              set({ history: pageData.items });
            }
          },

          reset: () =>
            set({
              status: 'idle',
              bet: 0,
              cells: [],
              lastResult: null,
              error: null,
            }),
        };
      },
      {
        name: 'winpeer-scratch-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, 50),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useScratchStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useScratchStore.setState({ history: [] });
  }
}, SCRATCH_GAME_ID);
