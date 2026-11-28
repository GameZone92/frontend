import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  JadeCutHistoryItem,
  JadeGem,
  JadeRound,
  JadeStatus,
  JadeStoneData,
} from '../types';
import { drawGem, gemOf } from '../utils/jade';
import {
  adjustUserBalance,
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
  whenPlatformReady,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginServerFairRound,
  recordFairRound,
} from '../../core/fair';
import {
  JADE_GAME_ID,
  JADE_GAME_NAME,
  jadeResultOf,
} from '../fair';
import {
  cutJadeStone,
  fetchJadeHistory,
  type JadeRoundResponseData,
} from '../api';

const HISTORY_SIZE = 50;
/** How long the laser takes to slash the stone before its gem is revealed. */
export const CUT_MS = 280;
/** How long the belt takes to carry a cut stone off and the next one in. */
export const FEED_MS = 650;
/** How long a cut stone shows its find before the belt carries it off. */
const SHOW_MS = 1400;
/** Pause between auto cuts once the next stone is in place. */
const AUTO_PAUSE_MS = 250;

/** Steps short of the laser a batch's first stone waits: off the belt's left end. */
export const BATCH_LEAD = 3;

/**
 * A batch's pace, per stone, in ms: the belt carries it into the laser
 * (`ride`; `lead` for the first, from off the belt), the laser cuts it
 * (`cut`), and its find shows until the next one rides in (`step` in all).
 * Bigger batches go quicker.
 */
export function batchPace(count: number) {
  const step = Math.max(350, Math.min(1000, Math.round(9000 / count)));
  return {
    step,
    lead: step,
    ride: Math.round(step * 0.5),
    cut: Math.min(CUT_MS, Math.round(step * 0.3)),
  };
}

const INITIAL_RECENT_CUTS: JadeCutHistoryItem[] = [
  {
    id: 'cut-1',
    multiplier: 1.5,
    gem: 'amethyst',
    timestamp: Date.now() - 18000,
  },
  {
    id: 'cut-2',
    multiplier: 1.1,
    gem: 'garnet',
    timestamp: Date.now() - 16000,
  },
  {
    id: 'cut-3',
    multiplier: 1.5,
    gem: 'amethyst',
    timestamp: Date.now() - 14000,
  },
  { id: 'cut-4', multiplier: 0.0, gem: 'stone', timestamp: Date.now() - 12000 },
  { id: 'cut-5', multiplier: 0.0, gem: 'stone', timestamp: Date.now() - 10000 },
  { id: 'cut-6', multiplier: 0.0, gem: 'stone', timestamp: Date.now() - 8000 },
  { id: 'cut-7', multiplier: 1.1, gem: 'garnet', timestamp: Date.now() - 6000 },
  { id: 'cut-8', multiplier: 0.0, gem: 'stone', timestamp: Date.now() - 4000 },
  { id: 'cut-9', multiplier: 1.1, gem: 'garnet', timestamp: Date.now() - 2000 },
];

export interface JadeState {
  mode: 'manual' | 'auto';
  betInput: number;
  batchCount: number;
  autoRounds: number;
  isAutoCutting: boolean;
  isRequesting: boolean;
  status: JadeStatus;
  /** Stones fed onto the belt so far; the stage keys the stone on it. */
  stoneNo: number;
  /**
   * Gems of the stones on the belt being cut or just cut, in the order the
   * laser reaches them; empty while they wait.
   */
  batch: JadeGem[];
  /** The bet on each stone of that batch. */
  batchBet: number;
  /** Steps the belt has moved a batch so far: stone n is under the laser at n + BATCH_LEAD. */
  batchMoved: number;
  /** How many of those stones have reached the laser (the last one is under it until cut). */
  batchAt: number;
  /** How many of those stones the laser has cut so far. */
  batchCut: number;
  /** Steps the belt has moved for batches in all; the stage moves the tread by them. */
  beltSteps: number;
  currentGem: JadeGem | null;
  stoneData: JadeStoneData | null;
  recentCuts: JadeCutHistoryItem[];
  history: JadeRound[];
  demoHistory: JadeRound[];
  error: string | null;

  setMode: (mode: 'manual' | 'auto') => void;
  setBetInput: (amount: number) => void;
  setBatchCount: (count: number) => void;
  setAutoRounds: (rounds: number) => void;
  clearError: () => void;
  cutStone: () => Promise<void>;
  /** The belt carries the stone off, cut or not, and brings the next one in. */
  nextStone: () => void;
  startAutoCut: () => void;
  stopAutoCut: () => void;
  reset: () => void;
  fetchHistoryPage: (
    pageIndex: number
  ) => Promise<{ items: JadeRound[]; totalPages: number } | null>;
  clearDemoSession: () => void;
}

let activePage0Promise: Promise<any> | null = null;

export const useJadeStore = create<JadeState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        let autoTimer: number | null = null;
        let advanceTimer: number | null = null;

        /** The belt carries the cut stone off and brings the next one in. */
        const advance = () => {
          advanceTimer = null;
          set((s) => ({ status: 'feeding', stoneNo: s.stoneNo + 1 }));
          setTimeout(() => {
            set({
              status: 'idle',
              isRequesting: false,
              currentGem: null,
              stoneData: null,
              batch: [],
              batchMoved: 0,
              batchAt: 0,
              batchCut: 0,
            });
            if (get().isAutoCutting) {
              autoTimer = window.setTimeout(
                () => void get().cutStone(),
                AUTO_PAUSE_MS
              );
            }
          }, FEED_MS);
        };

        /** A cut that can't go ahead; auto cut stops with it. */
        const fail = (error: string) => {
          if (autoTimer) clearTimeout(autoTimer);
          autoTimer = null;
          set({ error, isAutoCutting: false, isRequesting: false, status: 'idle' });
        };

        const performSingleCut = (
          betPerCut: number
        ): { gem: JadeGem; payout: number } => {
          const gem = drawGem();
          const payout = Math.round(betPerCut * gem.multiplier * 100) / 100;
          return { gem, payout };
        };

        return {
          mode: 'manual',
          betInput: 0,
          batchCount: 1,
          autoRounds: 10,
          isAutoCutting: false,
          isRequesting: false,
          status: 'idle',
          stoneNo: 0,
          batch: [],
          batchBet: 0,
          batchMoved: 0,
          batchAt: 0,
          batchCut: 0,
          beltSteps: 0,
          currentGem: null,
          stoneData: null,
          recentCuts: INITIAL_RECENT_CUTS,
          history: [],
          demoHistory: [],
          error: null,

          setMode: (mode) => set({ mode }),
          setBetInput: (val) =>
            set({ betInput: Number.isFinite(val) ? Math.max(0, val) : 0 }),
          setBatchCount: (val) =>
            set({ batchCount: Math.max(1, Math.min(100, Math.round(val))) }),
          setAutoRounds: (rounds) =>
            set({ autoRounds: Math.max(1, Math.round(rounds)) }),
          clearError: () => set({ error: null }),

          cutStone: async () => {
            const { betInput, batchCount, status, isRequesting } = get();
            if (status !== 'idle' || isRequesting) return;

            set({ isRequesting: true, error: null });

            const platform = getPlatform();
            const isDemo = isDemoSession();
            const totalBet = Math.round(betInput * batchCount * 100) / 100;

            if (totalBet > 0) {
              if (isDemo) {
                const balance = platform.wallet.getBalance();
                if (totalBet > balance || !platform.wallet.deduct(totalBet)) {
                  fail('Insufficient demo balance for this cut.');
                  return;
                }
              } else {
                if (!platform.session.isAuthed()) {
                  fail('Please sign in or enable demo play to place a bet.');
                  return;
                }
                const balance = platform.session.getUserBalance();
                if (balance === null || balance < totalBet) {
                  fail('Insufficient balance for this cut.');
                  return;
                }
                adjustUserBalance(-totalBet);
              }
            }

            // 1. DYNAMIC REAL PLAY MODE
            if (!isDemo && totalBet > 0) {
              let serverData: {
                round: JadeRoundResponseData;
                wallet: { balance: string };
              };

              try {
                const clientSeed =
                  typeof crypto !== 'undefined' && crypto.getRandomValues
                    ? crypto.getRandomValues(new Uint32Array(4)).join('-')
                    : uid();

                const res = await cutJadeStone({
                  betAmount: betInput,
                  batchCount,
                  clientSeed,
                });

                if (!res?.success || !res.data) {
                  throw new Error(res?.message || 'Cut request failed.');
                }

                serverData = res.data;
                beginServerFairRound(JADE_GAME_ID, serverData.round.id);
              } catch (err: any) {
                // Revert optimistic deduct on failure
                adjustUserBalance(totalBet);
                fail(
                  err?.response?.data?.message ||
                    err?.message ||
                    'Failed to execute jade cut.'
                );
                return;
              }

              const { round: srvRound, wallet: srvWallet } = serverData;

              // Convert server gems
              const results: { gem: JadeGem; payout: number }[] =
                srvRound.gems.map((g) => ({
                  gem: gemOf(g.gem),
                  payout: g.payout,
                }));

              const settleServer = () => {
                syncUserBalance(srvWallet.balance);

                const lastResult = results[results.length - 1]!;
                const newCutItems: JadeCutHistoryItem[] = results.map(
                  (r, idx) => ({
                    id: `${srvRound.id}-${idx}`,
                    multiplier: r.gem.multiplier,
                    gem: r.gem.id,
                    timestamp:
                      typeof srvRound.createdAt === 'string'
                        ? new Date(srvRound.createdAt).getTime()
                        : Number(srvRound.createdAt),
                  })
                );

                const roundRecord: JadeRound = {
                  id: srvRound.id,
                  gameId: JADE_GAME_ID,
                  gameName: JADE_GAME_NAME,
                  bet: totalBet,
                  payout: srvRound.payout,
                  multiplier: srvRound.multiplier,
                  outcome: srvRound.outcome,
                  timestamp:
                    typeof srvRound.createdAt === 'string'
                      ? new Date(srvRound.createdAt).getTime()
                      : Number(srvRound.createdAt),
                  gem: lastResult.gem.id,
                  batchCount,
                  serverSeedHash: srvRound.serverSeedHash,
                  clientSeed: srvRound.clientSeed,
                  nonce: srvRound.nonce,
                };

                recordFairRound({
                  gameId: JADE_GAME_ID,
                  gameName: JADE_GAME_NAME,
                  id: roundRecord.id,
                  bet: roundRecord.bet,
                  multiplier: roundRecord.multiplier,
                  payout: roundRecord.payout,
                  outcome: roundRecord.outcome,
                  timestamp: roundRecord.timestamp,
                  result: jadeResultOf(roundRecord),
                  seeds: {
                    serverSeedHash: roundRecord.serverSeedHash || '',
                    serverSeed: null,
                    clientSeed: roundRecord.clientSeed || '',
                    nonce: roundRecord.nonce || 0,
                    source: 'server',
                  },
                });

                const stoneData: JadeStoneData = {
                  id: `stone-${srvRound.id}`,
                  bet: betInput,
                  gem: lastResult.gem,
                  multiplier: lastResult.gem.multiplier,
                  payout: lastResult.payout,
                  timestamp: roundRecord.timestamp,
                };

                set((current) => ({
                  status: 'revealed',
                  batch: results.map((r) => r.gem),
                  batchAt: results.length,
                  batchCut: results.length,
                  currentGem: lastResult.gem,
                  stoneData,
                  recentCuts: [
                    ...newCutItems,
                    ...current.recentCuts,
                  ].slice(0, 30),
                  history: [
                    roundRecord,
                    ...current.history,
                  ].slice(0, HISTORY_SIZE),
                }));

                advanceTimer = window.setTimeout(advance, SHOW_MS);
              };

              const cut = () => {
                const fresh = {
                  status: 'cutting' as const,
                  isRequesting: false,
                  batch: [],
                  batchMoved: 0,
                  batchAt: 0,
                  batchCut: 0,
                  error: null,
                };

                if (results.length === 1) {
                  set(fresh);
                  setTimeout(() => settleServer(), CUT_MS);
                  return;
                }

                const pace = batchPace(results.length);
                set({
                  ...fresh,
                  batch: results.map((r) => r.gem),
                  batchBet: betInput,
                });

                const next = (i: number) => {
                  const steps = i === 0 ? BATCH_LEAD : 1;
                  set((s) => ({
                    batchMoved: s.batchMoved + steps,
                    beltSteps: s.beltSteps + steps,
                  }));
                  setTimeout(
                    () => {
                      set({ batchAt: i + 1 });
                      setTimeout(() => {
                        if (i + 1 === results.length) return settleServer();
                        set({ batchCut: i + 1 });
                        setTimeout(
                          () => next(i + 1),
                          pace.step - pace.ride - pace.cut
                        );
                      }, pace.cut);
                    },
                    i === 0 ? pace.lead : pace.ride
                  );
                };
                next(0);
              };

              cut();
              return;
            }

            // 2. DEMO PLAY MODE (OR 0-BET PREVIEW)
            const settleDemo = (
              results: { gem: JadeGem; payout: number }[]
            ) => {
              const totalPayout = results.reduce(
                (sum, r) => sum + r.payout,
                0
              );

              if (totalPayout > 0) {
                platform.wallet.credit(totalPayout);
              }

              const lastResult = results[results.length - 1]!;
              const newCutItems: JadeCutHistoryItem[] = results.map(
                (r, idx) => ({
                  id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                  multiplier: r.gem.multiplier,
                  gem: r.gem.id,
                  timestamp: Date.now(),
                })
              );

              const roundRecord: JadeRound = {
                id: `round-${Date.now()}`,
                gameId: JADE_GAME_ID,
                gameName: JADE_GAME_NAME,
                bet: totalBet,
                payout: totalPayout,
                multiplier:
                  totalBet > 0
                    ? Math.round((totalPayout / totalBet) * 100) / 100
                    : lastResult.gem.multiplier,
                outcome: totalPayout > totalBet ? 'win' : 'loss',
                timestamp: Date.now(),
                gem: lastResult.gem.id,
                batchCount,
              };

              const stoneData: JadeStoneData = {
                id: `stone-${Date.now()}`,
                bet: betInput,
                gem: lastResult.gem,
                multiplier: lastResult.gem.multiplier,
                payout: lastResult.payout,
                timestamp: Date.now(),
              };

              set((current) => ({
                status: 'revealed',
                batch: results.map((r) => r.gem),
                batchAt: results.length,
                batchCut: results.length,
                currentGem: lastResult.gem,
                stoneData,
                recentCuts: [...newCutItems, ...current.recentCuts].slice(
                  0,
                  30
                ),
                demoHistory: [
                  roundRecord,
                  ...current.demoHistory,
                ].slice(0, HISTORY_SIZE),
              }));

              advanceTimer = window.setTimeout(advance, SHOW_MS);
            };

            const cutDemo = () => {
              const results = Array.from({ length: batchCount }, () =>
                performSingleCut(betInput)
              );
              const fresh = {
                status: 'cutting' as const,
                isRequesting: false,
                batch: [],
                batchMoved: 0,
                batchAt: 0,
                batchCut: 0,
                error: null,
              };

              if (results.length === 1) {
                set(fresh);
                setTimeout(() => settleDemo(results), CUT_MS);
                return;
              }

              const pace = batchPace(results.length);
              set({
                ...fresh,
                batch: results.map((r) => r.gem),
                batchBet: betInput,
              });

              const next = (i: number) => {
                const steps = i === 0 ? BATCH_LEAD : 1;
                set((s) => ({
                  batchMoved: s.batchMoved + steps,
                  beltSteps: s.beltSteps + steps,
                }));
                setTimeout(
                  () => {
                    set({ batchAt: i + 1 });
                    setTimeout(() => {
                      if (i + 1 === results.length) return settleDemo(results);
                      set({ batchCut: i + 1 });
                      setTimeout(
                        () => next(i + 1),
                        pace.step - pace.ride - pace.cut
                      );
                    }, pace.cut);
                  },
                  i === 0 ? pace.lead : pace.ride
                );
              };
              next(0);
            };

            cutDemo();
          },

          nextStone: () => {
            const { status, isRequesting } = get();
            if (isRequesting || (status !== 'idle' && status !== 'revealed')) return;
            if (advanceTimer) clearTimeout(advanceTimer);
            if (autoTimer) clearTimeout(autoTimer);
            advanceTimer = null;
            autoTimer = null;
            advance();
          },

          startAutoCut: () => {
            const { isAutoCutting, status, isRequesting } = get();
            if (isAutoCutting) return;
            set({ isAutoCutting: true });
            if (status === 'idle' && !isRequesting) void get().cutStone();
          },

          stopAutoCut: () => {
            if (autoTimer) {
              clearTimeout(autoTimer);
              autoTimer = null;
            }
            set({ isAutoCutting: false });
          },

          reset: () => {
            if (autoTimer) clearTimeout(autoTimer);
            if (advanceTimer) clearTimeout(advanceTimer);
            set({
              status: 'idle',
              isRequesting: false,
              currentGem: null,
              stoneData: null,
              isAutoCutting: false,
              error: null,
            });
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const res = await fetchJadeHistory({
                  page: pageIndex + 1,
                  limit: 10,
                });
                if (res?.success && res.data) {
                  const items = (res.data.items || []).map((r: any) => ({
                    ...r,
                    gameId: JADE_GAME_ID,
                    gameName: JADE_GAME_NAME,
                    bet: Number(r.bet ?? r.totalStake ?? 0),
                    payout: Number(r.payout ?? 0),
                    multiplier: Number(r.multiplier ?? 0),
                    timestamp:
                      typeof r.timestamp === 'number'
                        ? r.timestamp
                        : new Date(r.timestamp || r.createdAt || r.created_at).getTime(),
                  }));
                  const totalPages =
                    res.data.pagination?.totalPages || res.totalPages || 1;
                  return { items, totalPages };
                }
                return null;
              } catch (error) {
                console.error('Failed to fetch Jade history:', error);
                return null;
              } finally {
                if (pageIndex === 0) activePage0Promise = null;
              }
            })();

            if (pageIndex === 0) activePage0Promise = promise;
            const result = await promise;
            if (pageIndex === 0 && result) {
              set({ history: result.items });
            }
            return result;
          },

          clearDemoSession: () => set({ demoHistory: [] }),
        };
      },
      {
        name: 'winpeer-jade-game',
        version: 2,
        partialize: (state) => ({
          betInput: state.betInput,
          batchCount: state.batchCount,
          history: state.history.slice(0, HISTORY_SIZE),
          demoHistory: state.demoHistory.slice(0, HISTORY_SIZE),
          recentCuts: state.recentCuts,
        }),
      }
    )
  )
);

// Initial history fetch when platform ready and user signed in
whenPlatformReady((platform) => {
  if (platform.session.hasUser() && !platform.demo.isEnabled()) {
    useJadeStore.getState().fetchHistoryPage(0);
  }
});

// Demo mode change listener
onDemoModeChange((demoEnabled) => {
  const s = useJadeStore.getState();
  s.stopAutoCut();
  if (!demoEnabled) {
    s.fetchHistoryPage(0);
  }
}, JADE_GAME_ID);
