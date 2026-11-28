import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { BarsDifficulty, BarsResult, BarsRound, BarsStatus } from '../types';
import {
  MAX_PICKS,
  evaluateBars,
  generateBarsBoard,
  randomPickBars,
  round2,
} from '../utils/bars';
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
  clearFairRoundsFor,
  recordFairRound,
} from '../../core/fair';
import { BARS_GAME_ID, BARS_GAME_NAME, barsResultOf } from '../fair';
import { cashOutBarsBet, fetchBarsHistory, fetchProfitLoss, playBarsBet, type BarsUserStats } from '../api';

const HISTORY_SIZE = 50;
/** How long the bars take to flip face-down (BarTile's 0.45s flip) before a new round reveals. */
const CLOSE_BOARD_MS = 450;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const activeHistoryRequests = new Map<number, Promise<{ items: BarsRound[]; totalPages: number } | null>>();

export interface BarsState {
  betInput: number;
  difficulty: BarsDifficulty;
  selectedIndices: number[];

  status: BarsStatus;
  allMultipliers: number[];
  revealedAll: boolean;
  lastResult: BarsResult | null;

  history: BarsRound[];
  demoHistory: BarsRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;
  userStats: BarsUserStats | null;
  isFetchingStats?: boolean;
  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setDifficulty: (d: BarsDifficulty) => void;
  togglePick: (idx: number) => void;
  randomPick: () => void;
  clearPicks: () => void;

  placeBet: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number, force?: boolean) => Promise<{ items: BarsRound[]; totalPages: number } | null>;
  fetchUserStats: () => Promise<void>;
  clearDemoSession: () => void;
  clearError: () => void;
  reset: () => void;
}

export const useBarsStore = create<BarsState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 5,
        difficulty: 'medium',
        selectedIndices: [2, 8, 14, 20, 26], // Default 5 elegant picks

        status: 'idle',
        allMultipliers: [],
        revealedAll: false,
        lastResult: null,

        history: [],
        demoHistory: [],
        historyCount: 0,
        historyWinCount: 0,
        historyWinsPercentage: 0,
        historyBestScore: '0.00',
        userStats: null,
        isFetchingStats: false,
        isRequesting: false,
        error: null,

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
        setDifficulty: (d) => {
          const { status } = get();
          if (status === 'rolling') return;
          set({
            difficulty: d,
            ...(status === 'settled'
              ? {
                status: 'idle',
                allMultipliers: [],
                revealedAll: false,
                lastResult: null,
              }
              : {}),
          });
        },

        togglePick: (idx) => {
          const { status, selectedIndices, isRequesting } = get();
          if (status === 'rolling' || isRequesting) return;

          if (status === 'settled') {
            set({
              status: 'idle',
              allMultipliers: [],
              revealedAll: false,
              lastResult: null,
              selectedIndices: [idx],
            });
            return;
          }

          if (selectedIndices.includes(idx)) {
            set({ selectedIndices: selectedIndices.filter((i) => i !== idx) });
          } else {
            if (selectedIndices.length < MAX_PICKS) {
              set({ selectedIndices: [...selectedIndices, idx].sort((a, b) => a - b) });
            }
          }
        },

        randomPick: () => {
          const { status, selectedIndices } = get();
          if (status === 'rolling') return;
          const count = selectedIndices.length > 0 ? selectedIndices.length : 5;
          set({
            status: 'idle',
            allMultipliers: [],
            revealedAll: false,
            lastResult: null,
            selectedIndices: randomPickBars(count),
          });
        },

        clearPicks: () => {
          const { status } = get();
          if (status === 'rolling') return;
          set({
            status: 'idle',
            allMultipliers: [],
            revealedAll: false,
            lastResult: null,
            selectedIndices: [],
          });
        },

        clearDemoSession: () => set({ demoHistory: [] }),
        clearError: () => set({ error: null }),
        reset: () =>
          set({
            status: 'idle',
            allMultipliers: [],
            revealedAll: false,
            lastResult: null,
            error: null,
          }),

        fetchHistoryPage: async (pageIndex: number, force = false) => {
          if (isDemoSession()) return null;
          if (!force && activeHistoryRequests.has(pageIndex)) {
            return activeHistoryRequests.get(pageIndex)!;
          }

          const promise = (async () => {
            try {
              const res = await fetchBarsHistory({ page: pageIndex + 1, limit: 10 });
              if (!res?.data?.items) return null;
              const items = res.data.items;
              const totalPages = res.data.pagination.totalPages;

              // Seed local history once if currently empty, avoiding infinite re-render triggers
              if (pageIndex === 0 && get().history.length === 0 && items.length > 0) {
                set({ history: items });
              }

              if (res?.data?.summary) {
                set({
                  historyCount: res.data.summary.totalRounds ?? 0,
                  historyWinCount: res.data.summary.winsCount ?? 0,
                  historyWinsPercentage: res.data.summary.winPercentage ?? 0,
                  historyBestScore: String(res.data.summary.bestScore ?? '0.00'),
                });
              }

              return {
                items,
                totalPages,
              };
            } catch (err) {
              console.error('Failed to fetch bars history:', err);
              return null;
            } finally {
              activeHistoryRequests.delete(pageIndex);
            }
          })();

          activeHistoryRequests.set(pageIndex, promise);
          return promise;
        },

        fetchHistory: async () => {
          if (isDemoSession()) return;
          await get().fetchHistoryPage(0, true);
        },

        fetchUserStats: async () => {
          if (isDemoSession()) return;
          if (get().isFetchingStats) return;
          try {
            set({ isFetchingStats: true });
            const res = await fetchProfitLoss();
            if (res?.data) {
              set({ userStats: res.data });
            }
          } catch (err) {
            console.error('Failed to fetch bars stats:', err);
          } finally {
            set({ isFetchingStats: false });
          }
        },

        placeBet: async () => {
          const { status, isRequesting, betInput, difficulty, selectedIndices } = get();
          if (status === 'rolling' || isRequesting) return;
          if (betInput <= 0) return;
          if (selectedIndices.length === 0) {
            set({ error: 'Pick at least 1 bar to play' });
            return;
          }

          const isDemo = isDemoSession();
          // A finished round leaves every bar face-up, the green picks included.
          // Flip them all face-down first so the new bet visibly starts from a fresh
          // board; the old multipliers stay on the backs until the bars are closed.
          const boardWasOpen = status === 'settled';
          const closeBoard = () =>
            set({ status: 'idle', revealedAll: false, lastResult: null, isRequesting: true, error: null });

          // 1. Client Demo Session Mode
          if (isDemo) {
            const ok = getPlatform().wallet.deduct(betInput);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              return;
            }

            closeBoard();
            if (boardWasOpen) await wait(CLOSE_BOARD_MS);

            const fair = beginFairRound(BARS_GAME_ID);
            const board = generateBarsBoard(
              fair.random,
              difficulty,
              selectedIndices.length,
            );
            const evalResult = evaluateBars(board, selectedIndices, betInput, difficulty);

            set({
              status: 'rolling',
              allMultipliers: board,
              revealedAll: false,
              lastResult: null,
              error: null,
              isRequesting: false,
            });

            setTimeout(() => {
              set({ revealedAll: true });

              if (evalResult.payout > 0) {
                getPlatform().wallet.credit(evalResult.payout);
              }

              const round: BarsRound = {
                id: uid(),
                gameId: BARS_GAME_ID,
                gameName: BARS_GAME_NAME,
                bet: betInput,
                multiplier: evalResult.multiplier,
                payout: evalResult.payout,
                outcome: evalResult.outcome,
                difficulty,
                selectedIndices,
                allMultipliers: board,
                timestamp: Date.now(),
                serverSeed: fair.seeds.serverSeed ?? undefined,
                serverSeedHash: fair.seeds.serverSeedHash,
                clientSeed: fair.seeds.clientSeed,
                nonce: fair.seeds.nonce,
              };

              recordFairRound({
                gameId: BARS_GAME_ID,
                gameName: BARS_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: round.multiplier,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: barsResultOf(round),
                seeds: fair.seeds,
              });
              clearFairRoundsFor(BARS_GAME_ID);

              set((state) => ({
                status: 'settled',
                lastResult: evalResult,
                demoHistory: [round, ...state.demoHistory.slice(0, HISTORY_SIZE - 1)],
              }));
            }, 700);

            return;
          }

          // 2. Real / Server Authenticated Mode
          closeBoard();

          try {
            // The request runs while the bars flip down; reveal once both are done.
            const [response] = await Promise.all([
              playBarsBet({
                betAmount: betInput,
                difficulty,
                selectedIndices,
              }),
              boardWasOpen ? wait(CLOSE_BOARD_MS) : Promise.resolve(),
            ]);

            const data = response?.data;
            if (!data || !data.roundId) {
              throw new Error(response?.message || 'Round failed');
            }

            beginServerFairRound(BARS_GAME_ID, data.roundId);
            if (data.wallet?.balance !== undefined) {
              syncUserBalance(data.wallet.balance);
            } else {
              getPlatform().wallet.deduct(betInput);
            }

            set({
              status: 'rolling',
              allMultipliers: data.allMultipliers,
              revealedAll: false,
              lastResult: null,
              isRequesting: false,
            });

            setTimeout(async () => {
              set({ revealedAll: true });

              if (data.payoutAmount > 0) {
                try {
                  // Settle via dedicated /bars/cashout API instead of direct /api/wallet/credit
                  const cashoutRes = await cashOutBarsBet({ roundId: data.roundId });
                  if (cashoutRes?.data?.wallet?.balance !== undefined) {
                    syncUserBalance(cashoutRes.data.wallet.balance);
                  } else {
                    adjustUserBalance(data.payoutAmount);
                  }
                } catch (cashoutErr) {
                  console.warn('[Bars] Cashout settlement notice:', cashoutErr);
                  void getPlatform().session.refreshUser?.();
                }
              }

              const evalResult: BarsResult = {
                payout: data.payoutAmount,
                multiplier: data.multiplier,
                outcome: data.outcome,
                selectedIndices: data.selectedIndices,
                revealedMultipliers: data.revealedMultipliers,
                allMultipliers: data.allMultipliers,
                difficulty: data.difficulty,
              };

              const round: BarsRound = {
                id: data.roundId,
                gameId: BARS_GAME_ID,
                gameName: BARS_GAME_NAME,
                bet: data.betAmount,
                multiplier: data.multiplier,
                payout: data.payoutAmount,
                outcome: data.outcome,
                difficulty: data.difficulty,
                selectedIndices: data.selectedIndices,
                allMultipliers: data.allMultipliers,
                timestamp: data.completedAt ? new Date(data.completedAt).getTime() : Date.now(),
                serverSeed: data.serverSeed ?? undefined,
                serverSeedHash: data.serverSeedHash,
                clientSeed: data.clientSeed,
                nonce: data.nonce,
              };

              recordFairRound({
                gameId: BARS_GAME_ID,
                gameName: BARS_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: round.multiplier,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: barsResultOf(round),
                seeds: {
                  serverSeed: data.serverSeed ?? null,
                  serverSeedHash: data.serverSeedHash,
                  clientSeed: data.clientSeed,
                  nonce: data.nonce,
                  source: 'server' as const,
                },
              });
              clearFairRoundsFor(BARS_GAME_ID);

              set((state) => {
                const isWin = data.outcome === 'win' || data.payoutAmount > 0;
                const newCount = (state.historyCount || 0) + 1;
                const newWinCount = isWin ? (state.historyWinCount || 0) + 1 : (state.historyWinCount || 0);
                const newWinPercent = newCount > 0 ? Math.round((newWinCount / newCount) * 100) : 0;
                const newBest = Math.max(Number(state.historyBestScore) || 0, data.multiplier).toFixed(2);

                return {
                  status: 'settled',
                  lastResult: evalResult,
                  history: [round, ...state.history.slice(0, HISTORY_SIZE - 1)],
                  historyCount: newCount,
                  historyWinCount: newWinCount,
                  historyWinsPercentage: newWinPercent,
                  historyBestScore: newBest,
                };
              });
            }, 700);
          } catch (err: any) {
            syncUserBalance(undefined);
            const message =
              err?.response?.data?.error ||
              err?.response?.data?.message ||
              err?.message ||
              'Round failed';
            set({
              error: String(message),
              isRequesting: false,
              status: 'idle',
            });
          }
        },
      }),
      {
        name: 'winpeer_bars_store_v1',
        partialize: (state) => ({
          betInput: state.betInput,
          difficulty: state.difficulty,
          selectedIndices: state.selectedIndices,
          demoHistory: state.demoHistory,
        }),
      },
    ),
  ),
);

onDemoModeChange((isDemo) => {
  const store = useBarsStore.getState();
  if (isDemo) {
    clearFairRoundsFor(BARS_GAME_ID);
    store.clearDemoSession();
  } else {
    // When switching from Demo to Real mode: completely clear demo history!
    store.clearDemoSession();
    useBarsStore.setState({ history: [] });
  }
}, BARS_GAME_ID);
