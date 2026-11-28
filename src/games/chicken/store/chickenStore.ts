import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  ChickenDifficulty,
  ChickenLane,
  ChickenResult,
  ChickenRound,
  ChickenStatus,
} from '../types';
import {
  generateRoadLanes,
  getPreset,
  multiplierForLane,
} from '../utils/chicken';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { CHICKEN_GAME_ID, CHICKEN_GAME_NAME } from '../fair';
import {
  createChickenBet,
  hopChickenLane,
  cashOutChickenBet,
  fetchActiveChickenGame,
  fetchChickenHistory,
} from '../api';
import {
  buildServerRound,
  calculateStatsUpdate,
  extractErrorMessage,
  restoreServerLanes,
  revealAllSafe,
  revealAllWithHazard,
  round2,
  toNumber,
} from './chickenMappers';

const HISTORY_SIZE = 50;
const STORAGE_KEY = 'winpeer-chicken-ui';

export interface ChickenState {
  // Input settings
  betInput: number;
  difficulty: ChickenDifficulty;

  // Active game session
  status: ChickenStatus;
  roundId: number;
  activeGameId: string | null;
  bet: number;
  lanes: ChickenLane[];
  currentLane: number; // -1 = on starting curb; 0..totalLanes-1 = active lanes
  totalLanes: number;
  currentMultiplier: number;
  nextMultiplier: number;
  currentPayout: number;
  profitAmount: number;

  // Fairness seeds
  serverSeedHash: string | null;
  clientSeed: string | null;
  nonce: number | null;

  // Outcome & history
  lastResult: ChickenResult | null;
  history: ChickenRound[];
  demoHistory: ChickenRound[];

  // Aggregated player stats
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;

  // Request & hydration state
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setBetInput: (v: number) => void;
  setDifficulty: (d: ChickenDifficulty) => void;
  startGame: () => Promise<void>;
  hopForward: () => Promise<void>;
  cashOut: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number, force?: boolean) => Promise<{ items: ChickenRound[]; totalPages: number } | null>;
  clearDemoSession: () => void;
  resetSession: () => void;
  hydrate: (force?: boolean) => Promise<void>;
}

export const useChickenStore = create<ChickenState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        let chickenFairSeeds: FairSeedInfo | null = null;
        let activePage0Promise: Promise<{ items: ChickenRound[]; totalPages: number } | null> | null = null;
        let activeHydratePromise: Promise<void> | null = null;
        let lastHydrateTimestamp = 0;
        const HYDRATE_COOLDOWN_MS = 2500;

        const syncWallet = async () => {
          if (isDemoSession()) return;
          await getPlatform().session.refreshUser?.();
        };

        const recordLocalRound = (
          lanesCleared: number,
          multiplier: number,
          payout: number,
          outcome: 'win' | 'loss',
        ) => {
          const s = get();
          const preset = getPreset(s.difficulty);
          const round: ChickenRound = {
            id: uid(),
            bet: s.bet,
            difficulty: s.difficulty,
            lanesCleared,
            totalLanes: preset.lanes,
            multiplier,
            outcome,
            payout,
            timestamp: Date.now(),
            serverSeed: chickenFairSeeds?.serverSeed ?? null,
            serverSeedHash: chickenFairSeeds?.serverSeedHash ?? undefined,
            clientSeed: chickenFairSeeds?.clientSeed ?? undefined,
            nonce: chickenFairSeeds?.nonce ?? undefined,
          };

          recordFairRound({
            id: round.id,
            gameId: CHICKEN_GAME_ID,
            gameName: CHICKEN_GAME_NAME,
            placedAt: round.timestamp,
            bet: round.bet,
            multiplier,
            payout,
            outcome,
            result: {
              difficulty: s.difficulty,
              lanes: s.lanes,
              lanesCleared,
              detonatedAt: outcome === 'loss' ? lanesCleared : null,
            },
            seeds: chickenFairSeeds
              ? {
                  serverSeedHash: chickenFairSeeds.serverSeedHash,
                  serverSeed: chickenFairSeeds.serverSeed ?? null,
                  clientSeed: chickenFairSeeds.clientSeed,
                  nonce: chickenFairSeeds.nonce,
                  source: 'server',
                }
              : null,
            complete: true,
          } as any);

          chickenFairSeeds = null;
          clearFairRoundsFor(CHICKEN_GAME_ID);

          if (isDemoSession()) {
            set((cur) => ({
              demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
            }));
          } else {
            set((cur) => ({
              ...calculateStatsUpdate(cur, round, HISTORY_SIZE),
            }));
          }
        };

        const recordServerRound = (round: ChickenRound) => {
          set((cur) => calculateStatsUpdate(cur, round, HISTORY_SIZE));
        };

        return {
          betInput: 10,
          difficulty: 'easy',

          status: 'idle',
          roundId: 1,
          activeGameId: null,
          bet: 0,
          lanes: generateRoadLanes('easy'),
          currentLane: -1,
          totalLanes: 19,
          currentMultiplier: 1,
          nextMultiplier: 1.03,
          currentPayout: 0,
          profitAmount: 0,

          serverSeedHash: null,
          clientSeed: null,
          nonce: null,

          lastResult: null,
          history: [],
          demoHistory: [],

          historyCount: 0,
          historyWinCount: 0,
          historyWinsPercentage: 0,
          historyBestScore: '0.00',

          isHydrating: false,
          isSubmitting: false,
          error: null,

          setBetInput: (v) => {
            const s = get();
            if (s.status === 'playing' || s.isSubmitting) return;
            set({ betInput: Math.max(0, round2(v)) });
          },

          setDifficulty: (d) => {
            const s = get();
            if (s.status === 'playing' || s.isSubmitting) return;
            const preset = getPreset(d);
            set({
              difficulty: d,
              totalLanes: preset.lanes,
              nextMultiplier: preset.multipliers[0] ?? 1.03,
              lanes: generateRoadLanes(d),
            });
          },

          fetchHistoryPage: async (pageIndex: number, _force = false) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await fetchChickenHistory({ page: pageIndex + 1, limit: 10 });
                const envelope = response.data;
                const items = envelope?.items ?? [];
                const totalPages = envelope?.pagination?.totalPages ?? 1;

                set({
                  historyCount: envelope?.pagination?.total ?? 0,
                  historyWinCount: envelope?.summary?.winsCount ?? 0,
                  historyWinsPercentage: envelope?.summary?.winPercentage ?? 0,
                  historyBestScore: envelope?.summary?.bestScore ?? '0.00',
                  ...(pageIndex === 0 ? { history: items } : {}),
                });

                return { items, totalPages };
              } catch (error) {
                console.error('Failed to fetch Chicken history:', error);
                return null;
              } finally {
                if (pageIndex === 0) {
                  activePage0Promise = null;
                }
              }
            })();

            if (pageIndex === 0) {
              activePage0Promise = promise;
            }

            return promise;
          },

          startGame: async () => {
            const s = get();
            if (s.status === 'playing' || s.isSubmitting) return;
            if (s.betInput <= 0) return;

            const isDemo = isDemoSession();
            const platform = getPlatform();

            // Demo Mode Game Start
            if (isDemo) {
              const balance = platform.wallet.getBalance();
              if (s.betInput > balance) {
                set({ error: 'Insufficient demo balance.' });
                return;
              }
              platform.wallet.deduct(s.betInput);

              try {
                const fairCtx = beginFairRound(CHICKEN_GAME_ID);
                chickenFairSeeds = fairCtx.seeds;
              } catch {
                chickenFairSeeds = null;
              }

              const preset = getPreset(s.difficulty);
              const generatedLanes = generateRoadLanes(s.difficulty);

              set({
                roundId: s.roundId + 1,
                activeGameId: null,
                status: 'playing',
                bet: s.betInput,
                lanes: generatedLanes,
                currentLane: -1,
                totalLanes: preset.lanes,
                currentMultiplier: 1,
                nextMultiplier: preset.multipliers[0],
                currentPayout: s.betInput,
                profitAmount: 0,
                lastResult: null,
                error: null,
              });
              return;
            }

            // Real Server Bet
            set({ isSubmitting: true, error: null });

            try {
              const fairCtx = beginFairRound(CHICKEN_GAME_ID);
              const response = await createChickenBet({
                betAmount: s.betInput,
                difficulty: s.difficulty,
                clientSeed: fairCtx?.seeds?.clientSeed,
              });

              const rawResponse: any = response;
              const data =
                rawResponse?.data?.gameId
                  ? rawResponse.data
                  : rawResponse?.data?.activeGame
                  ? rawResponse.data.activeGame
                  : rawResponse?.gameId
                  ? rawResponse
                  : rawResponse?.data;

              if (!data || !data.gameId) {
                throw new Error(response?.message || 'Unable to start Chicken game.');
              }

              const preset = getPreset(data.difficulty || s.difficulty);
              const currentLane = typeof data.currentLane === 'number' ? data.currentLane : -1;
              const restoredLanes = restoreServerLanes(preset, data.laneResults, currentLane);

              beginServerFairRound(CHICKEN_GAME_ID, data.gameId);

              const bet = round2(toNumber(data.betAmount, s.betInput));
              const currentMultiplier = round2(toNumber(data.accumulatedMultiplier, 1.0));
              const currentPayout = round2(toNumber(data.payoutAmount, bet * currentMultiplier));
              const profitAmount = round2(toNumber(data.profitAmount, currentPayout - bet));

              set({
                status: 'playing',
                activeGameId: data.gameId,
                difficulty: data.difficulty,
                bet,
                currentLane,
                totalLanes: preset.lanes,
                lanes: restoredLanes,
                currentMultiplier,
                nextMultiplier: round2(
                  toNumber(data.nextMultiplier, preset.multipliers[currentLane + 1] ?? 1.03),
                ),
                currentPayout,
                profitAmount,
                serverSeedHash: data.serverSeedHash,
                clientSeed: data.clientSeed,
                nonce: data.nonce,
                lastResult: null,
                error: null,
              });

              await syncWallet();
            } catch (error: any) {
              const message = extractErrorMessage(error, 'Unable to start Chicken game.');

              // If backend reports an existing active game, seamlessly hydrate and resume
              if (/active chicken game/i.test(message)) {
                set({ error: null, isSubmitting: false });
                await get().hydrate(true);
                return;
              }

              set({ error: message });
            } finally {
              set({ isSubmitting: false });
            }
          },

          hopForward: async () => {
            const s = get();
            if (s.status !== 'playing' || s.isSubmitting) return;

            const nextLaneIdx = s.currentLane + 1;
            const isDemo = isDemoSession();

            // Demo Mode Hop
            if (isDemo) {
              const targetLane = s.lanes[nextLaneIdx];
              if (!targetLane) return;

              // Collision window pacing
              if (!targetLane.isHazard) {
                set({ isSubmitting: true });
                if (get().status !== 'playing') {
                  set({ isSubmitting: false });
                  return;
                }
              }

              const current = get();
              if (current.status !== 'playing') {
                set({ isSubmitting: false });
                return;
              }

              const updatedLanes = current.lanes.map((l, i) =>
                i === nextLaneIdx ? { ...l, revealed: true } : l,
              );

              // Hazard encountered -> Splat / Bust
              if (targetLane.isHazard) {
                const allRevealed = revealAllWithHazard(updatedLanes, nextLaneIdx);
                recordLocalRound(nextLaneIdx, 0, 0, 'loss');

                set({
                  isSubmitting: false,
                  status: 'busted',
                  lanes: allRevealed,
                  currentLane: nextLaneIdx,
                  currentMultiplier: 0,
                  currentPayout: 0,
                  profitAmount: -current.bet,
                  lastResult: {
                    kind: 'loss',
                    amount: current.bet,
                    multiplier: 0,
                    lanesCleared: nextLaneIdx,
                  totalLanes: current.totalLanes,
                },
              });
              return;
            }

              // Safe hop
              const newMultiplier = targetLane.multiplier;
              const newPayout = round2(current.bet * newMultiplier);
              const newProfit = round2(newPayout - current.bet);
              const isFinalLane = nextLaneIdx >= current.totalLanes - 1;

              // Final lane jackpot
              if (isFinalLane) {
                const allRevealed = revealAllSafe(updatedLanes);
                getPlatform().wallet.credit(newPayout);
                recordLocalRound(current.totalLanes, newMultiplier, newPayout, 'win');

                set({
                  isSubmitting: false,
                  status: 'cashed_out',
                  lanes: allRevealed,
                  currentLane: nextLaneIdx,
                  currentMultiplier: newMultiplier,
                  nextMultiplier: newMultiplier,
                  currentPayout: newPayout,
                  profitAmount: newProfit,
                  lastResult: {
                    kind: 'win',
                    amount: newPayout,
                    multiplier: newMultiplier,
                    lanesCleared: current.totalLanes,
                    totalLanes: current.totalLanes,
                  },
                });
                return;
              }

              const upcomingMultiplier = multiplierForLane(current.difficulty, nextLaneIdx + 1);

              set({
                isSubmitting: false,
                lanes: updatedLanes,
                currentLane: nextLaneIdx,
                currentMultiplier: newMultiplier,
                nextMultiplier: upcomingMultiplier,
                currentPayout: newPayout,
                profitAmount: newProfit,
              });
              return;
            }

            // Real Server Hop
            if (!s.activeGameId) {
              set({ error: 'No active Chicken game.' });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              if (get().status !== 'playing') {
                set({ isSubmitting: false });
                return;
              }

              const response = await hopChickenLane({ gameId: s.activeGameId });
              const rawResponse: any = response;
              const data =
                rawResponse?.data?.gameId
                  ? rawResponse.data
                  : rawResponse?.data?.activeGame
                  ? rawResponse.data.activeGame
                  : rawResponse?.gameId
                  ? rawResponse
                  : rawResponse?.data;

              if (!data) {
                throw new Error(response?.message || 'Hop step failed on server.');
              }

              const currentLanes = s.lanes.map((lane) => {
                if (lane.index === nextLaneIdx) {
                  return {
                    ...lane,
                    revealed: true,
                    isHazard: data.status === 'BUSTED',
                    carColor: data.lastLane?.carColor ?? lane.carColor,
                  };
                }
                return lane;
              });

              // Server Busted
              if (data.status === 'BUSTED') {
                const allRevealed = revealAllWithHazard(currentLanes, nextLaneIdx);

                recordFairRound({
                  id: data.gameId,
                  gameId: CHICKEN_GAME_ID,
                  gameName: CHICKEN_GAME_NAME,
                  bet: s.bet,
                  multiplier: 0,
                  payout: 0,
                  outcome: 'loss',
                  timestamp: Date.now(),
                  result: {
                    difficulty: s.difficulty,
                    lanes: allRevealed,
                    lanesCleared: nextLaneIdx,
                    detonatedAt: nextLaneIdx,
                  },
                  seeds: {
                    serverSeedHash: data.serverSeedHash,
                    serverSeed: data.serverSeed ?? null,
                    clientSeed: data.clientSeed,
                    nonce: data.nonce,
                    source: 'server',
                  },
                  complete: true,
                } as any);

                const completedRound = buildServerRound({
                  gameId: data.gameId,
                  bet: s.bet,
                  difficulty: s.difficulty,
                  lanesCleared: nextLaneIdx,
                  totalLanes: s.totalLanes,
                  multiplier: 0,
                  payout: 0,
                  outcome: 'loss',
                  serverSeed: data.serverSeed ?? null,
                  serverSeedHash: data.serverSeedHash,
                  clientSeed: data.clientSeed,
                  nonce: data.nonce,
                });

                set({
                  isSubmitting: false,
                  status: 'busted',
                  activeGameId: null,
                  lanes: allRevealed,
                  currentLane: nextLaneIdx,
                  currentMultiplier: 0,
                  currentPayout: 0,
                  profitAmount: -s.bet,
                  lastResult: {
                    kind: 'loss',
                    amount: s.bet,
                    multiplier: 0,
                    lanesCleared: nextLaneIdx,
                    totalLanes: s.totalLanes,
                  },
                });

                recordServerRound(completedRound);
                await syncWallet();
                return;
              }

              // Server Safe Hop
              const newMultiplier = round2(toNumber(data.accumulatedMultiplier, 1.0));
              const newPayout = round2(toNumber(data.payoutAmount, s.bet * newMultiplier));
              const newProfit = round2(toNumber(data.profitAmount, newPayout - s.bet));
              const isAutoCashedOut = data.status === 'CASHED_OUT';

              // Road Completed (Jackpot)
              if (isAutoCashedOut) {
                const allRevealed = revealAllSafe(currentLanes);

                recordFairRound({
                  id: data.gameId,
                  gameId: CHICKEN_GAME_ID,
                  gameName: CHICKEN_GAME_NAME,
                  bet: s.bet,
                  multiplier: newMultiplier,
                  payout: newPayout,
                  outcome: 'win',
                  timestamp: Date.now(),
                  result: {
                    difficulty: s.difficulty,
                    lanes: allRevealed,
                    lanesCleared: s.totalLanes,
                    detonatedAt: null,
                  },
                  seeds: {
                    serverSeedHash: data.serverSeedHash,
                    serverSeed: data.serverSeed ?? null,
                    clientSeed: data.clientSeed,
                    nonce: data.nonce,
                    source: 'server',
                  },
                  complete: true,
                } as any);

                const completedRound = buildServerRound({
                  gameId: data.gameId,
                  bet: s.bet,
                  difficulty: s.difficulty,
                  lanesCleared: s.totalLanes,
                  totalLanes: s.totalLanes,
                  multiplier: newMultiplier,
                  payout: newPayout,
                  outcome: 'win',
                  serverSeed: data.serverSeed ?? null,
                  serverSeedHash: data.serverSeedHash,
                  clientSeed: data.clientSeed,
                  nonce: data.nonce,
                });

                set({
                  isSubmitting: false,
                  status: 'cashed_out',
                  activeGameId: null,
                  lanes: allRevealed,
                  currentLane: nextLaneIdx,
                  currentMultiplier: newMultiplier,
                  nextMultiplier: newMultiplier,
                  currentPayout: newPayout,
                  profitAmount: newProfit,
                  lastResult: {
                    kind: 'win',
                    amount: newPayout,
                    multiplier: newMultiplier,
                    lanesCleared: s.totalLanes,
                    totalLanes: s.totalLanes,
                  },
                });

                recordServerRound(completedRound);
                await syncWallet();
                return;
              }

              // Standard intermediate safe hop
              set({
                isSubmitting: false,
                lanes: currentLanes,
                currentLane: nextLaneIdx,
                currentMultiplier: newMultiplier,
                nextMultiplier: round2(toNumber(data.nextMultiplier, 1.0)),
                currentPayout: newPayout,
                profitAmount: newProfit,
              });
            } catch (error: any) {
              set({
                error: extractErrorMessage(error, 'Hop failed.'),
                isSubmitting: false,
              });
            }
          },

          cashOut: async () => {
            const s = get();
            if (s.status !== 'playing' || s.currentLane < 0 || s.isSubmitting) return;

            const isDemo = isDemoSession();

            // Demo Cashout
            if (isDemo) {
              const payout = round2(s.bet * s.currentMultiplier);
              const profit = round2(payout - s.bet);

              getPlatform().wallet.credit(payout);

              const allRevealed = revealAllSafe(s.lanes);
              recordLocalRound(s.currentLane + 1, s.currentMultiplier, payout, 'win');

              set({
                status: 'cashed_out',
                lanes: allRevealed,
                currentPayout: payout,
                profitAmount: profit,
                lastResult: {
                  kind: 'win',
                  amount: payout,
                  multiplier: s.currentMultiplier,
                  lanesCleared: s.currentLane + 1,
                  totalLanes: s.totalLanes,
                },
              });
              return;
            }

            // Real Server Cashout
            if (!s.activeGameId) {
              set({ error: 'No active Chicken game.' });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await cashOutChickenBet({ gameId: s.activeGameId });
              const rawResponse: any = response;
              const data =
                rawResponse?.data?.gameId
                  ? rawResponse.data
                  : rawResponse?.data?.activeGame
                  ? rawResponse.data.activeGame
                  : rawResponse?.gameId
                  ? rawResponse
                  : rawResponse?.data;

              if (!data) {
                throw new Error(response?.message || 'Cash out failed on server.');
              }

              const multiplier = round2(toNumber(data.accumulatedMultiplier, s.currentMultiplier));
              const payout = round2(toNumber(data.payoutAmount, s.bet * multiplier));
              const profit = round2(toNumber(data.profitAmount, payout - s.bet));
              const allRevealed = revealAllSafe(s.lanes);

              recordFairRound({
                id: data.gameId,
                gameId: CHICKEN_GAME_ID,
                gameName: CHICKEN_GAME_NAME,
                bet: s.bet,
                multiplier,
                payout,
                outcome: 'win',
                timestamp: Date.now(),
                result: {
                  difficulty: s.difficulty,
                  lanes: allRevealed,
                  lanesCleared: s.currentLane + 1,
                  detonatedAt: null,
                },
                seeds: {
                  serverSeedHash: data.serverSeedHash,
                  serverSeed: data.serverSeed ?? null,
                  clientSeed: data.clientSeed,
                  nonce: data.nonce,
                  source: 'server',
                },
                complete: true,
              } as any);

              const completedRound = buildServerRound({
                gameId: data.gameId,
                bet: s.bet,
                difficulty: s.difficulty,
                lanesCleared: s.currentLane + 1,
                totalLanes: s.totalLanes,
                multiplier,
                payout,
                outcome: 'win',
                serverSeed: data.serverSeed ?? null,
                serverSeedHash: data.serverSeedHash,
                clientSeed: data.clientSeed,
                nonce: data.nonce,
              });

              set({
                isSubmitting: false,
                status: 'cashed_out',
                activeGameId: null,
                lanes: allRevealed,
                currentMultiplier: multiplier,
                currentPayout: payout,
                profitAmount: profit,
                lastResult: {
                  kind: 'win',
                  amount: payout,
                  multiplier,
                  lanesCleared: s.currentLane + 1,
                  totalLanes: s.totalLanes,
                },
              });

              recordServerRound(completedRound);
              await syncWallet();
            } catch (error: any) {
              set({
                error: extractErrorMessage(error, 'Cash out failed.'),
                isSubmitting: false,
              });
            }
          },

          clearDemoSession: () => set({ demoHistory: [] }),

          resetSession: () => {
            const s = get();
            const preset = getPreset(s.difficulty);
            set({
              status: 'idle',
              activeGameId: null,
              bet: 0,
              currentLane: -1,
              lanes: generateRoadLanes(s.difficulty),
              totalLanes: preset.lanes,
              currentMultiplier: 1,
              nextMultiplier: preset.multipliers[0],
              currentPayout: 0,
              profitAmount: 0,
              lastResult: null,
              error: null,
            });
          },

          hydrate: async (force = false) => {
            const s = get();
            if (isDemoSession()) return;
            if (s.status === 'playing' && s.activeGameId && !force) return;

            if (activeHydratePromise) {
              return activeHydratePromise;
            }

            if (Date.now() - lastHydrateTimestamp < HYDRATE_COOLDOWN_MS && !force) {
              return;
            }

            activeHydratePromise = (async () => {
              set({ isHydrating: true });
              try {
                const response = await fetchActiveChickenGame();
                lastHydrateTimestamp = Date.now();
                const rawData: any = response?.data || response;
                const active =
                  rawData?.activeGame ?? rawData?.data ?? (rawData?.gameId ? rawData : null);

                if (active && (active.status === 'ACTIVE' || active.status === 'playing')) {
                  const preset = getPreset(active.difficulty);
                  const currentLane = typeof active.currentLane === 'number' ? active.currentLane : -1;
                  const restoredLanes = restoreServerLanes(preset, active.laneResults, currentLane);

                  beginServerFairRound(CHICKEN_GAME_ID, active.gameId);

                  set({
                    status: 'playing',
                    activeGameId: active.gameId,
                    difficulty: active.difficulty,
                    bet: round2(toNumber(active.betAmount)),
                    currentLane,
                    totalLanes: preset.lanes,
                    lanes: restoredLanes,
                    currentMultiplier: round2(toNumber(active.accumulatedMultiplier, 1.0)),
                    nextMultiplier: round2(
                      toNumber(active.nextMultiplier, preset.multipliers[currentLane + 1] ?? 1.0),
                    ),
                    currentPayout: round2(toNumber(active.payoutAmount, active.betAmount)),
                    profitAmount: round2(toNumber(active.profitAmount, 0)),
                    serverSeedHash: active.serverSeedHash,
                    clientSeed: active.clientSeed,
                    nonce: active.nonce,
                    lastResult: null,
                    error: null,
                  });

                  await syncWallet();
                } else if (get().status === 'playing' || force) {
                  const preset = getPreset(get().difficulty);
                  set({
                    status: 'idle',
                    activeGameId: null,
                    bet: 0,
                    currentLane: -1,
                    lanes: generateRoadLanes(get().difficulty),
                    totalLanes: preset.lanes,
                    currentMultiplier: 1,
                    nextMultiplier: preset.multipliers[0],
                    currentPayout: 0,
                    profitAmount: 0,
                    lastResult: null,
                    error: null,
                  });
                }
              } catch (err) {
                console.error('Failed to hydrate active Chicken game:', err);
              } finally {
                set({ isHydrating: false });
                activeHydratePromise = null;
              }
            })();

            return activeHydratePromise;
          },
        };
      },
      {
        name: STORAGE_KEY,
        version: 1,
        partialize: (state) => ({
          betInput: state.betInput,
          difficulty: state.difficulty,
          demoHistory: state.demoHistory.slice(0, HISTORY_SIZE),
        }),
        onRehydrateStorage: () => (state) => {
          if (state) {
            const preset = getPreset(state.difficulty);
            state.totalLanes = preset.lanes;
            state.lanes = generateRoadLanes(state.difficulty);
            state.nextMultiplier = preset.multipliers[0] ?? 1.03;
          }
        },
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useChickenStore.getState();
  store.resetSession();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useChickenStore.setState({ history: [] });
    if (getPlatform().session.isAuthed?.() || getPlatform().session.hasUser?.()) {
      void store.hydrate();
    }
  }
}, CHICKEN_GAME_ID);
