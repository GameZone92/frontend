import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { DiamondColor, DiamondsResult, DiamondsRound, DiamondsStatus } from '../types';
import { DIAMONDS_CONFIG, evaluateDiamonds, generateDiamonds } from '../utils/diamonds';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  clearFairRoundsFor,
  recordFairRound,
} from '../../core/fair';
import { DIAMONDS_GAME_ID, DIAMONDS_GAME_NAME, diamondsResultOf } from '../fair';
import { placeDiamondsBet, fetchDiamondsHistory, fetchDiamondsProfitLoss } from '../api';

const HISTORY_SIZE = 50;

export interface DiamondsUserStats {
  timeframe: string;
  fromDate: string;
  totalBets: number;
  totalWagered: number;
  totalWon: number;
  netProfit: number;
  winsCount: number;
  winPercentage: number;
  highestMultiplier: number;
  highestWinPayout: number;
}

export type DiamondsTab = 'history' | 'stats';

export interface DiamondsState {
  activeTab: DiamondsTab;
  isFetchingStats: boolean;
  betInput: number;
  status: DiamondsStatus;
  diamonds: DiamondColor[];
  revealedCount: number;
  lastResult: DiamondsResult | null;
  history: DiamondsRound[];
  demoHistory: DiamondsRound[];
  userStats: DiamondsUserStats | null;
  isRequesting: boolean;
  error: string | null;

  setActiveTab: (tab: DiamondsTab) => void;
  setBetInput: (v: number) => void;
  placeBet: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: DiamondsRound[]; totalPages: number } | null>;
  fetchUserStats: () => Promise<void>;
  clearDemoSession: () => void;
  clearError: () => void;
  reset: () => void;
}

let activeDiamondsHistoryPagePromise: Promise<{ items: DiamondsRound[]; totalPages: number } | null> | null = null;

const DEFAULT_DEMO_ROUNDS: DiamondsRound[] = [
  {
    id: 'diamonds-demo-1',
    gameId: DIAMONDS_GAME_ID,
    gameName: DIAMONDS_GAME_NAME,
    bet: 5,
    multiplier: 4.0,
    payout: 20,
    outcome: 'win',
    diamonds: ['cyan', 'cyan', 'cyan', 'purple', 'purple'],
    combination: 'full_house',
    combinationName: 'Full House',
    matchedIndices: [0, 1, 2, 3, 4],
    timestamp: Date.now() - 300000,
  },
  {
    id: 'diamonds-demo-2',
    gameId: DIAMONDS_GAME_ID,
    gameName: DIAMONDS_GAME_NAME,
    bet: 5,
    multiplier: 2.0,
    payout: 10,
    outcome: 'win',
    diamonds: ['yellow', 'yellow', 'green', 'green', 'pink'],
    combination: 'two_pair',
    combinationName: '2 Pairs',
    matchedIndices: [0, 1, 2, 3],
    timestamp: Date.now() - 240000,
  },
  {
    id: 'diamonds-demo-3',
    gameId: DIAMONDS_GAME_ID,
    gameName: DIAMONDS_GAME_NAME,
    bet: 5,
    multiplier: 0.1,
    payout: 0.5,
    outcome: 'loss',
    diamonds: ['red', 'red', 'blue', 'cyan', 'green'],
    combination: 'one_pair',
    combinationName: '1 Pair',
    matchedIndices: [0, 1],
    timestamp: Date.now() - 180000,
  },
  {
    id: 'diamonds-demo-4',
    gameId: DIAMONDS_GAME_ID,
    gameName: DIAMONDS_GAME_NAME,
    bet: 5,
    multiplier: 0.0,
    payout: 0,
    outcome: 'loss',
    diamonds: ['purple', 'yellow', 'red', 'pink', 'blue'],
    combination: 'no_match',
    combinationName: 'No Match',
    matchedIndices: [],
    timestamp: Date.now() - 120000,
  },
];

export const useDiamondsStore = create<DiamondsState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        activeTab: 'history',
        isFetchingStats: false,
        betInput: 10,
        status: 'idle',
        diamonds: [],
        revealedCount: 0,
        lastResult: null,
        history: [],
        demoHistory: DEFAULT_DEMO_ROUNDS,
        userStats: null,
        isRequesting: false,
        error: null,

        setActiveTab: (activeTab) => set({ activeTab }),

        setBetInput: (v) =>
          set({ betInput: Math.max(1, Math.min(100, Math.round(v * 100) / 100)) }),

        clearDemoSession: () => set({ demoHistory: [] }),

        clearError: () => set({ error: null }),

        placeBet: async () => {
          const { status, isRequesting, betInput } = get();
          if (status === 'rolling' || isRequesting) return;
          if (betInput <= 0) return;

          const isDemo = isDemoSession();

          // ------------------------------------------------------------------
          // 1. DEMO MODE
          // ------------------------------------------------------------------
          if (isDemo) {
            const ok = getPlatform().wallet.deduct(betInput);
            if (!ok) {
              set({ error: 'Insufficient demo balance' });
              return;
            }

            const fair = beginFairRound(DIAMONDS_GAME_ID);
            const drawnDiamonds = generateDiamonds(fair.random);
            const evalResult = evaluateDiamonds(drawnDiamonds, betInput);

            set({
              status: 'rolling',
              diamonds: drawnDiamonds,
              revealedCount: 0,
              lastResult: null,
              error: null,
            });

            let count = 0;
            const interval = setInterval(() => {
              count += 1;
              set({ revealedCount: count });

              if (count >= 5) {
                clearInterval(interval);

                if (evalResult.payout > 0) {
                  getPlatform().wallet.credit(evalResult.payout);
                }

                const round: DiamondsRound = {
                  id: uid(),
                  gameId: DIAMONDS_GAME_ID,
                  gameName: DIAMONDS_GAME_NAME,
                  bet: betInput,
                  multiplier: evalResult.multiplier,
                  payout: evalResult.payout,
                  profit: Number((evalResult.payout - betInput).toFixed(2)),
                  houseEdge: DIAMONDS_CONFIG.getHouseEdge(),
                  outcome: evalResult.outcome,
                  diamonds: drawnDiamonds,
                  combination: evalResult.combination,
                  combinationName: evalResult.combinationName,
                  matchedIndices: evalResult.matchedIndices,
                  timestamp: Date.now(),
                  serverSeed: fair.seeds.serverSeed ?? undefined,
                  serverSeedHash: fair.seeds.serverSeedHash,
                  clientSeed: fair.seeds.clientSeed,
                  nonce: fair.seeds.nonce,
                };

                recordFairRound({
                  gameId: DIAMONDS_GAME_ID,
                  gameName: DIAMONDS_GAME_NAME,
                  id: round.id,
                  bet: round.bet,
                  multiplier: round.multiplier,
                  payout: round.payout,
                  outcome: round.outcome,
                  timestamp: round.timestamp,
                  result: diamondsResultOf(round),
                  seeds: fair.seeds,
                });
                clearFairRoundsFor(DIAMONDS_GAME_ID);

                set((s) => ({
                  status: 'settled',
                  lastResult: {
                    ...evalResult,
                    roundId: round.id,
                  },
                  demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
                }));
              }
            }, 120);

            return;
          }

          // ------------------------------------------------------------------
          // 2. REAL SERVER MODE
          // ------------------------------------------------------------------
          set({ isRequesting: true, error: null });

          try {
            const data = await placeDiamondsBet({
              betAmount: betInput,
            });

            const { bet: betData, result: apiResult, wallet: walletData, fairness: fairnessData } = data;

            const drawnDiamonds: DiamondColor[] =
              Array.isArray(apiResult.diamonds) && apiResult.diamonds.length === 5
                ? apiResult.diamonds
                : generateDiamonds(() => Math.random());

            const evalResult: DiamondsResult = {
              outcome: apiResult.outcome,
              amount: apiResult.amount,
              multiplier: apiResult.multiplier,
              payout: apiResult.payout,
              diamonds: drawnDiamonds,
              combination: apiResult.combination,
              combinationName: apiResult.combinationName,
              matchedIndices: apiResult.matchedIndices || [],
            };

            set({
              status: 'rolling',
              diamonds: drawnDiamonds,
              revealedCount: 0,
              lastResult: null,
            });

            let count = 0;
            const interval = setInterval(() => {
              count += 1;
              set({ revealedCount: count });

              if (count >= 5) {
                clearInterval(interval);

                // Sync server-authoritative balance
                if (walletData && typeof walletData.balance === 'number') {
                  syncUserBalance(walletData.balance);
                }

                const round: DiamondsRound = {
                  id: String(betData.id || uid()),
                  gameId: DIAMONDS_GAME_ID,
                  gameName: DIAMONDS_GAME_NAME,
                  bet: betInput,
                  multiplier: evalResult.multiplier,
                  payout: evalResult.payout,
                  profit: betData?.profitAmount !== undefined ? Number(betData.profitAmount) : Number((evalResult.payout - betInput).toFixed(2)),
                  houseEdge: fairnessData?.houseEdge,
                  outcome: evalResult.outcome,
                  diamonds: drawnDiamonds,
                  combination: evalResult.combination,
                  combinationName: evalResult.combinationName,
                  matchedIndices: evalResult.matchedIndices,
                  timestamp: Date.now(),
                  serverSeed: fairnessData?.serverSeed,
                  serverSeedHash: fairnessData?.serverSeedHash,
                  clientSeed: fairnessData?.clientSeed,
                  nonce: fairnessData?.nonce,
                };

                // Provably fair verification record
                recordFairRound({
                  gameId: DIAMONDS_GAME_ID,
                  gameName: DIAMONDS_GAME_NAME,
                  id: round.id,
                  bet: round.bet,
                  multiplier: round.multiplier,
                  payout: round.payout,
                  outcome: round.outcome,
                  timestamp: round.timestamp,
                  result: diamondsResultOf(round),
                  seeds: fairnessData
                    ? {
                        serverSeedHash: fairnessData.serverSeedHash,
                        serverSeed: fairnessData.serverSeed ?? null,
                        clientSeed: fairnessData.clientSeed,
                        nonce: fairnessData.nonce,
                        source: 'server',
                      }
                    : null,
                });
                clearFairRoundsFor(DIAMONDS_GAME_ID);

                set((s) => ({
                  status: 'settled',
                  isRequesting: false,
                  lastResult: {
                    ...evalResult,
                    roundId: round.id,
                  },
                  history: [round, ...s.history].slice(0, HISTORY_SIZE),
                }));

                // If user is actively looking at Stats tab, refresh stats only;
                // if on My Bets tab, RoundHistoryPanel will reload history without calling pl.
                if (get().activeTab === 'stats') {
                  void get().fetchUserStats();
                }
              }
            }, 120);
          } catch (err: any) {
            set({
              isRequesting: false,
              error: err?.message || 'Failed to place bet. Please try again.',
            });
          }
        },

        fetchHistory: async () => {
          if (isDemoSession()) return;
          try {
            const data = await fetchDiamondsHistory(1, 10);
            if (data && Array.isArray(data.items)) {
              const mapped: DiamondsRound[] = data.items.map((item) => ({
                id: String(item.id),
                gameId: item.gameId || DIAMONDS_GAME_ID,
                gameName: item.gameName || DIAMONDS_GAME_NAME,
                bet: Number(item.bet),
                multiplier: Number(item.multiplier),
                payout: Number(item.payout),
                profit: item.profit !== undefined ? Number(item.profit) : Number((Number(item.payout) - Number(item.bet)).toFixed(2)),
                houseEdge: item.houseEdge,
                outcome: item.outcome,
                diamonds: item.diamonds,
                combination: item.combination,
                combinationName: item.combinationName,
                matchedIndices: item.matchedIndices || [],
                timestamp: item.timestamp,
                serverSeed: item.serverSeed,
                serverSeedHash: item.serverSeedHash,
                clientSeed: item.clientSeed,
                nonce: item.nonce,
              }));
              set({ history: mapped });
            }
          } catch {
            // Silently ignore or retry
          }
        },

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          const page = pageIndex + 1;

          if (pageIndex === 0 && activeDiamondsHistoryPagePromise) {
            return activeDiamondsHistoryPagePromise;
          }

          const promise = (async () => {
            try {
              const res = await fetchDiamondsHistory(page, 10);
              const mapped: DiamondsRound[] = (res.items || []).map((item) => ({
                id: String(item.id),
                gameId: item.gameId || DIAMONDS_GAME_ID,
                gameName: item.gameName || DIAMONDS_GAME_NAME,
                bet: Number(item.bet),
                multiplier: Number(item.multiplier),
                payout: Number(item.payout),
                profit: item.profit !== undefined ? Number(item.profit) : Number((Number(item.payout) - Number(item.bet)).toFixed(2)),
                houseEdge: item.houseEdge,
                outcome: item.outcome,
                diamonds: item.diamonds,
                combination: item.combination,
                combinationName: item.combinationName,
                matchedIndices: item.matchedIndices || [],
                timestamp: item.timestamp,
                serverSeed: item.serverSeed,
                serverSeedHash: item.serverSeedHash,
                clientSeed: item.clientSeed,
                nonce: item.nonce,
              }));

              if (pageIndex === 0) {
                set({ history: mapped });
              }

              return {
                items: mapped,
                totalPages: Math.max(1, res.totalPages || res.pagination?.totalPages || 1),
              };
            } catch {
              return null;
            } finally {
              if (pageIndex === 0) {
                activeDiamondsHistoryPagePromise = null;
              }
            }
          })();

          if (pageIndex === 0) {
            activeDiamondsHistoryPagePromise = promise;
          }

          return promise;
        },

        fetchUserStats: async () => {
          if (isDemoSession()) return;
          if (get().isFetchingStats) return;
          try {
            set({ isFetchingStats: true });
            const res = await fetchDiamondsProfitLoss();
            if (res?.success && res.data) {
              set({ userStats: res.data });
            }
          } catch {
            // Ignore background stat errors
          } finally {
            set({ isFetchingStats: false });
          }
        },

        reset: () =>
          set({
            status: 'idle',
            diamonds: [],
            revealedCount: 0,
            lastResult: null,
            error: null,
          }),
      }),
      {
        name: 'winpeer-diamonds-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          betInput: s.betInput,
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useDiamondsStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useDiamondsStore.setState({ history: [] });
  if (!enabled) {
    if (store.activeTab === 'stats') {
      void store.fetchUserStats();
    } else {
      void store.fetchHistory();
    }
  }
}, DIAMONDS_GAME_ID);
