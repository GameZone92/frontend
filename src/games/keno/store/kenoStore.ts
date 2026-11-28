import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { KenoResult, KenoRisk, KenoRound, KenoStatus } from '../types';
import {
  DRAW_COUNT,
  MAX_PICKS,
  TOTAL_NUMBERS,
  countHits,
  generateDraw,
  payoutMultiplier,
} from '../utils/keno';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, recordFairRound, serverSeedsOf } from '../../core/fair';
import { KENO_GAME_ID, KENO_GAME_NAME, kenoResultOf } from '../fair';

const HISTORY_SIZE = 50;
const REVEAL_INTERVAL_MS = 110;
const SETTLE_DELAY_MS = 350;

let activePage0Promise: Promise<{ items: KenoRound[]; totalPages: number } | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

const syncWalletBalance = (walletData: any) => {
  if (!walletData) return;
  const finalBalance = Number(walletData.balance);
  syncUserBalance(finalBalance);
};

export interface KenoState {
  betInput: number;
  risk: KenoRisk;
  picks: number[];

  status: KenoStatus;
  bet: number;
  roundRisk: KenoRisk;
  roundPicks: number[];
  drawn: number[];
  revealCount: number;

  lastResult: KenoResult | null;
  history: KenoRound[];
  demoHistory: KenoRound[];
  clearDemoSession: () => void;

  setBetInput: (v: number) => void;
  setRisk: (r: KenoRisk) => void;
  togglePick: (n: number) => void;
  clearPicks: () => void;
  autoPick: (count?: number) => void;
  startDraw: () => void;
  reset: () => void;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: KenoRound[]; totalPages: number } | null>;
}

export const useKenoStore = create<KenoState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,
        risk: 'medium',
        picks: [],

        status: 'idle',
        bet: 0,
        roundRisk: 'medium',
        roundPicks: [],
        drawn: [],
        revealCount: 0,

        lastResult: null,
        history: [],
        demoHistory: [],
        clearDemoSession: () => set({ demoHistory: [] }),

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

        setRisk: (r) => {
          if (get().status === 'drawing') return;
          set({ risk: r });
        },

        togglePick: (n) => {
          const s = get();
          if (s.status === 'drawing') return;
          if (n < 1 || n > TOTAL_NUMBERS) return;
          const isPicked = s.picks.includes(n);
          const next = isPicked
            ? s.picks.filter((p) => p !== n)
            : s.picks.length >= MAX_PICKS
              ? s.picks
              : [...s.picks, n].sort((a, b) => a - b);
          set({
            picks: next,
            drawn: [],
            revealCount: 0,
            lastResult: null,
          });
        },

        clearPicks: () => {
          if (get().status === 'drawing') return;
          set({
            picks: [],
            drawn: [],
            revealCount: 0,
            lastResult: null,
          });
        },

        autoPick: (count) => {
          const s = get();
          if (s.status === 'drawing') return;
          const target = Math.min(MAX_PICKS, count ?? MAX_PICKS);
          const pickedSet = new Set(s.picks);
          if (pickedSet.size >= target) return;
          const pool: number[] = [];
          for (let n = 1; n <= TOTAL_NUMBERS; n += 1) {
            if (!pickedSet.has(n)) pool.push(n);
          }
          const need = target - pickedSet.size;
          for (let i = 0; i < need; i += 1) {
            const j = i + Math.floor(Math.random() * (pool.length - i));
            [pool[i], pool[j]] = [pool[j]!, pool[i]!];
          }
          const chosen = pool.slice(0, need);
          const next = [...s.picks, ...chosen].sort((a, b) => a - b);
          set({
            picks: next,
            drawn: [],
            revealCount: 0,
            lastResult: null,
          });
        },

        startDraw: async () => {
          const { status, betInput, risk, picks } = get();
          if (status !== 'idle') return;
          if (betInput < 0.1 || betInput > 10000) {
            console.error("Bet amount must be between 0.1 and 10,000");
            return;
          }
          if (picks.length < 1 || picks.length > MAX_PICKS) {
            console.error(`Please select between 1 and ${MAX_PICKS} numbers`);
            return;
          }

          const uniquePicks = new Set(picks);
          if (uniquePicks.size !== picks.length) return;
          
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            const fair = beginFairRound(KENO_GAME_ID);
            const draw = generateDraw(fair.random);
            const hits = countHits(picks, draw);
            const multiplier = payoutMultiplier(risk, picks.length, hits);
            const payoutAmount = round2(betInput * multiplier);
            const isWon = payoutAmount > 0;
            
            set({
              status: 'drawing',
              bet: betInput,
              roundRisk: risk,
              roundPicks: picks,
              drawn: draw,
              revealCount: 0,
              lastResult: null,
            });

            const demoRound: KenoRound = {
              id: uid(),
              bet: betInput,
              risk,
              picks,
              drawn: draw,
              hits,
              multiplier,
              outcome: isWon ? 'win' : 'loss',
              payout: payoutAmount,
              timestamp: Date.now(),
              serverSeed: fair.seeds?.serverSeed ?? undefined,
              serverSeedHash: fair.seeds?.serverSeedHash,
              clientSeed: fair.seeds?.clientSeed,
              nonce: fair.seeds?.nonce,
            };

            const demoResult: KenoResult = {
              kind: isWon ? 'win' : 'loss',
              amount: isWon ? payoutAmount : round2(betInput),
              multiplier,
              hits,
              picksCount: picks.length
            };

            const tick = () => {
              const cur = get();
              if (cur.status !== 'drawing') return;
              const nextCount = cur.revealCount + 1;
              set({ revealCount: nextCount });
              if (nextCount < DRAW_COUNT) {
                window.setTimeout(tick, REVEAL_INTERVAL_MS);
              } else {
                window.setTimeout(() => {
                  if (payoutAmount > 0) getPlatform().wallet.credit(payoutAmount);
                  recordFairRound({
                    gameId: KENO_GAME_ID,
                    gameName: KENO_GAME_NAME,
                    id: demoRound.id,
                    bet: demoRound.bet,
                    multiplier: demoRound.multiplier,
                    payout: demoRound.payout,
                    outcome: demoRound.outcome,
                    timestamp: demoRound.timestamp,
                    result: kenoResultOf(demoRound),
                    seeds: fair.seeds,
                  });
                  const cur = get();
                  set({
                    status: 'idle',
                    bet: 0,
                    lastResult: demoResult,
                    demoHistory: [demoRound, ...cur.demoHistory].slice(0, HISTORY_SIZE),
                  });
                }, SETTLE_DELAY_MS);
              }
            };
            
            window.setTimeout(tick, REVEAL_INTERVAL_MS);
            return;
          }

          try {
            const res = await getPlatform().api.post('/keno/bet', {
              betAmount: betInput,
              risk,
              picks,
              clientSeed: uid(), // Generates a unique client seed per round
            });

            if (!res.data.success) {
              getPlatform().wallet.credit(betInput);
              throw new Error(res.data.message || "Failed to start Keno round");
            }

            const { round, result, wallet } = res.data.data;
            beginServerFairRound(KENO_GAME_ID, String(round.id));
            const draw = round.drawn_numbers;

            set({
              status: 'drawing',
              bet: betInput,
              roundRisk: risk,
              roundPicks: picks,
              drawn: draw,
              revealCount: 0,
              lastResult: null,
            });

            const tick = () => {
              const cur = get();
              if (cur.status !== 'drawing') return;
              const nextCount = cur.revealCount + 1;
              set({ revealCount: nextCount });
              if (nextCount < DRAW_COUNT) {
                window.setTimeout(tick, REVEAL_INTERVAL_MS);
              } else {
                window.setTimeout(() => settle(round, result, wallet), SETTLE_DELAY_MS);
              }
            };

            const settle = (serverRound: any, serverResult: any, serverWallet: any) => {
              const cur = get();
              if (cur.status !== 'drawing') return;
              
              syncWalletBalance(serverWallet);

              const newRoundRecord: KenoRound = {
                id: serverRound.id,
                bet: serverRound.wager_amount,
                risk: serverRound.risk,
                picks: serverRound.picks,
                drawn: serverRound.drawn_numbers,
                hits: serverRound.hits,
                multiplier: serverRound.multiplier,
                outcome: serverResult.kind,
                payout: serverRound.payout_amount,
                timestamp: new Date(serverRound.created_at).getTime(),
                serverSeed: serverRound.server_seed || serverRound.serverSeed || undefined,
                serverSeedHash: serverRound.server_seed_hash || serverRound.serverSeedHash || undefined,
                clientSeed: serverRound.client_seed || serverRound.clientSeed || undefined,
                nonce: serverRound.nonce !== undefined ? Number(serverRound.nonce) : undefined,
              };

              // Snapshot for the Verify column, with the seeds the server disclosed
              recordFairRound({
                gameId: KENO_GAME_ID,
                gameName: KENO_GAME_NAME,
                id: newRoundRecord.id,
                bet: Number(newRoundRecord.bet),
                multiplier: Number(newRoundRecord.multiplier),
                payout: Number(newRoundRecord.payout),
                outcome: newRoundRecord.outcome,
                timestamp: newRoundRecord.timestamp,
                result: kenoResultOf(newRoundRecord),
                seeds: serverSeedsOf(serverRound),
              });

              set({
                status: 'idle',
                bet: 0,
                lastResult: serverResult,
                history: [newRoundRecord, ...cur.history].slice(0, HISTORY_SIZE),
              });
            };

            window.setTimeout(tick, REVEAL_INTERVAL_MS);
          } catch (error: any) {
            console.error("Keno Error:", error);
            set({ status: 'idle' });
          }
        },

        reset: () =>
          set({
            status: 'idle',
            bet: 0,
            drawn: [],
            revealCount: 0,
            lastResult: null,
          }),

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const res = await getPlatform().api.get(`/keno/history?limit=10&page=${pageIndex + 1}`);
              if (res.data.success && res.data.data?.rounds) {
                const items = res.data.data.rounds.map((serverRound: any) => ({
                  id: serverRound.id,
                  bet: serverRound.wager_amount,
                  risk: serverRound.risk,
                  picks: serverRound.picks || [],
                  drawn: serverRound.drawn_numbers || [],
                  hits: serverRound.hits || 0,
                  multiplier: serverRound.multiplier,
                  outcome: serverRound.is_won ? 'win' : 'loss',
                  payout: serverRound.payout_amount,
                  timestamp: new Date(serverRound.created_at).getTime(),
                  serverSeed: serverRound.server_seed || serverRound.serverSeed || undefined,
                  serverSeedHash: serverRound.server_seed_hash || serverRound.serverSeedHash || undefined,
                  clientSeed: serverRound.client_seed || serverRound.clientSeed || undefined,
                  nonce: serverRound.nonce !== undefined ? Number(serverRound.nonce) : undefined,
                }));
                if (pageIndex === 0 && get().history.length === 0 && items.length > 0) {
                  set({ history: items.slice(0, HISTORY_SIZE) });
                }
                return {
                  items,
                  totalPages: res.data.data.totalPages,
                };
              }
              return null;
            } catch (error) {
              console.error('Failed to fetch keno history page:', error);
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
      }),
      {
        name: 'winpeer-keno-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          risk: s.risk,
          picks: s.picks,
        }),
      },
    ),
  ),
);

export const REVEAL_TICK_MS = REVEAL_INTERVAL_MS;

onDemoModeChange((enabled) => {
  const store = useKenoStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
    useKenoStore.setState({ history: [] });
  } else {
    useKenoStore.setState({ history: [] });
  }
}, KENO_GAME_ID);
