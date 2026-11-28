import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  SnakesDifficulty,
  SnakesResult,
  SnakesRoll,
  SnakesRound,
  SnakesStatus,
  SnakesTile,
} from '../types';
import {
  generateSnakesBoard,
  getStepPath,
  MAX_ROLLS,
  MIN_BET,
  MAX_BET,
  rollTwoDice,
  round2,
} from '../utils/snakes';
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
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { SNAKES_GAME_ID, SNAKES_GAME_NAME } from '../fair';
import {
  cashOutSnakesBet,
  createSnakesBet,
  fetchActiveSnakesGame,
  fetchSnakesHistory,
  rollSnakesAgain,
  type SnakesGameResponseData,
} from '../api';

const HISTORY_SIZE = 50;
let currentFairSeeds: FairSeedInfo | null = null;
let activePage0Promise: Promise<{ items: SnakesRound[]; totalPages: number } | null> | null = null;
let lastHistoryPage0Time = 0;
let lastHistoryResult: { items: SnakesRound[]; totalPages: number } | null = null;
let activeHydratePromise: Promise<void> | null = null;
let lastHydrateTimestamp = 0;
const HYDRATE_COOLDOWN_MS = 3000;

export interface SnakesState {
  bet: number;
  difficulty: SnakesDifficulty;
  status: SnakesStatus;
  turbo: boolean;

  board: SnakesTile[];
  snakePositions: number[];
  tokenPosition: number;
  highlightIndex: number | null;
  currentRollNumber: number;
  maxRolls: number;

  dice: [number, number];
  accumulatedMultiplier: number;
  currentRoundRolls: SnakesRoll[];

  activeGameId: string | null;
  isHydrating: boolean;
  isSubmitting: boolean;

  lastResult: SnakesResult | null;
  history: SnakesRound[];
  demoHistory: SnakesRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;
  error: string | null;

  setBet: (b: number) => void;
  setDifficulty: (d: SnakesDifficulty) => void;
  toggleTurbo: () => void;
  startRound: () => Promise<void>;
  rollAgain: () => Promise<void>;
  cashOut: () => Promise<void>;
  hydrate: (force?: boolean) => Promise<void>;
  fetchHistoryPage: (pageIndex: number, force?: boolean) => Promise<{ items: SnakesRound[]; totalPages: number } | null>;
  reset: () => void;
  clearError: () => void;
}

const initialBoardData = generateSnakesBoard('medium');

export const useSnakesStore = create<SnakesState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));



        /**
         * Animate the token moving step by step across the path of tiles.
         */
        const animateSteps = async (
          stepPath: number[],
          turbo: boolean,
        ): Promise<void> => {
          if (stepPath.length === 0) return;
          if (turbo) {
            const finalPos = stepPath[stepPath.length - 1] ?? 0;
            set({ tokenPosition: finalPos, highlightIndex: finalPos });
            return;
          }

          const stepDelay = Math.max(70, Math.min(160, 1100 / stepPath.length));
          for (const pos of stepPath) {
            set({ tokenPosition: pos, highlightIndex: pos });
            await sleep(stepDelay);
          }
          await sleep(120);
        };

        const handleRoundLoss = (
          roundId: string,
          betAmount: number,
          bittenPosition: number,
          rolls: SnakesRoll[],
          snakePositions: number[],
          fairSeeds?: FairSeedInfo | null,
        ) => {
          const current = get();

          const revealedBoard = current.board.map((tile) => ({
            ...tile,
            revealed: tile.type === 'snake' ? true : tile.revealed,
          }));

          const isDemo = isDemoSession();
          const effectiveSeeds = isDemo
            ? (currentFairSeeds ? { ...currentFairSeeds, serverSeed: null } : null)
            : fairSeeds;

          const round: SnakesRound = {
            id: roundId,
            gameId: SNAKES_GAME_ID,
            gameName: SNAKES_GAME_NAME,
            bet: betAmount,
            multiplier: 0,
            outcome: 'loss',
            payout: 0,
            timestamp: Date.now(),
            difficulty: current.difficulty,
            rollsCount: rolls.length,
            totalRolls: MAX_ROLLS,
            finalPosition: bittenPosition,
            reason: 'bitten',
            rolls,
            snakePositions,
            serverSeed: isDemo ? undefined : effectiveSeeds?.serverSeed ?? undefined,
            serverSeedHash: effectiveSeeds?.serverSeedHash ?? undefined,
            clientSeed: effectiveSeeds?.clientSeed ?? undefined,
            nonce: effectiveSeeds?.nonce ?? undefined,
          };

          recordFairRound({
            gameId: SNAKES_GAME_ID,
            gameName: SNAKES_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: 0,
            payout: 0,
            outcome: 'loss',
            timestamp: round.timestamp,
            result: {
              difficulty: current.difficulty,
              snakePositions,
              rolls,
              rollsCompleted: rolls.length,
              finalPosition: bittenPosition,
              bitten: true,
            },
            seeds: effectiveSeeds ?? null,
          });

          const isDemoSessionActive = isDemoSession();
          set({
            board: revealedBoard,
            status: 'settled',
            activeGameId: null,
            lastResult: {
              outcome: 'loss',
              payout: 0,
              multiplier: 0,
              rollsCompleted: rolls.length,
              finalPosition: bittenPosition,
              reason: 'bitten',
            },
            ...(isDemoSessionActive
              ? { demoHistory: [round, ...current.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [round, ...current.history].slice(0, HISTORY_SIZE) }),
          });

          lastHistoryPage0Time = 0;
          lastHistoryResult = null;
          lastHydrateTimestamp = 0;
        };

        const handleRoundWin = (
          roundId: string,
          betAmount: number,
          multiplier: number,
          finalPos: number,
          rolls: SnakesRoll[],
          snakePositions: number[],
          reason: 'cashout' | 'max_rolls',
          fairSeeds?: FairSeedInfo | null,
          wallet?: { balance: string | number } | null,
        ) => {
          const current = get();
          const payout = round2(betAmount * multiplier);

          const isDemo = isDemoSession();
          const effectiveSeeds = isDemo
            ? (currentFairSeeds ? { ...currentFairSeeds, serverSeed: null } : null)
            : fairSeeds;

          if (isDemo) {
            getPlatform().wallet.credit(payout);
          } else {
            if (wallet?.balance != null) {
              syncUserBalance(wallet.balance);
            } else {
              adjustUserBalance(payout);
            }
          }

          const revealedBoard = current.board.map((t) => ({ ...t, revealed: true }));

          const round: SnakesRound = {
            id: roundId,
            gameId: SNAKES_GAME_ID,
            gameName: SNAKES_GAME_NAME,
            bet: betAmount,
            multiplier,
            outcome: 'win',
            payout,
            timestamp: Date.now(),
            difficulty: current.difficulty,
            rollsCount: rolls.length,
            totalRolls: MAX_ROLLS,
            finalPosition: finalPos,
            reason,
            rolls,
            snakePositions,
            serverSeed: isDemo ? undefined : effectiveSeeds?.serverSeed ?? undefined,
            serverSeedHash: effectiveSeeds?.serverSeedHash ?? undefined,
            clientSeed: effectiveSeeds?.clientSeed ?? undefined,
            nonce: effectiveSeeds?.nonce ?? undefined,
          };

          recordFairRound({
            gameId: SNAKES_GAME_ID,
            gameName: SNAKES_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier,
            payout,
            outcome: 'win',
            timestamp: round.timestamp,
            result: {
              difficulty: current.difficulty,
              snakePositions,
              rolls,
              rollsCompleted: rolls.length,
              finalPosition: finalPos,
              bitten: false,
            },
            seeds: effectiveSeeds ?? null,
          });

          set({
            board: revealedBoard,
            status: 'settled',
            activeGameId: null,
            lastResult: {
              outcome: 'win',
              payout,
              multiplier,
              rollsCompleted: rolls.length,
              finalPosition: finalPos,
              reason,
            },
            ...(isDemo
              ? { demoHistory: [round, ...current.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [round, ...current.history].slice(0, HISTORY_SIZE) }),
          });

          lastHistoryPage0Time = 0;
          lastHistoryResult = null;
          lastHydrateTimestamp = 0;
        };

        const applyServerState = (data: SnakesGameResponseData) => {
          const { tiles, snakePositions } = generateSnakesBoard(data.difficulty);
          const rolls = data.rolls || [];
          const hitPositions = new Set(rolls.map((r) => r.toPosition));

          const boardWithHits = tiles.map((t) => ({
            ...t,
            revealed: hitPositions.has(t.index) || (data.status !== 'ACTIVE' && t.type === 'snake'),
            hitCount: rolls.filter((r) => r.toPosition === t.index).length,
          }));

          set({
            activeGameId: data.gameId,
            bet: data.betAmount,
            difficulty: data.difficulty,
            status: data.status === 'ACTIVE' ? 'playing' : 'settled',
            board: boardWithHits,
            snakePositions,
            tokenPosition: data.tokenPosition,
            highlightIndex: data.tokenPosition,
            currentRollNumber: data.currentRollNumber,
            maxRolls: data.maxRolls,
            dice: data.dice,
            accumulatedMultiplier: data.accumulatedMultiplier,
            currentRoundRolls: rolls,
            error: null,
          });
        };

        return {
          bet: 1,
          difficulty: 'medium',
          status: 'idle',
          turbo: false,

          board: initialBoardData.tiles,
          snakePositions: initialBoardData.snakePositions,
          tokenPosition: 0,
          highlightIndex: null,
          currentRollNumber: 0,
          maxRolls: MAX_ROLLS,

          dice: [1, 1],
          accumulatedMultiplier: 0,
          currentRoundRolls: [],

          activeGameId: null,
          isHydrating: false,
          isSubmitting: false,

          lastResult: null,
          history: [],
          demoHistory: [],
          historyCount: 0,
          historyWinCount: 0,
          historyWinsPercentage: 0,
          historyBestScore: '0.00',
          error: null,

          setBet: (b) => {
            const current = get();
            if (current.status !== 'idle' && current.status !== 'settled') return;
            if (b === null || b === undefined || typeof b !== 'number' || Number.isNaN(b) || !Number.isFinite(b)) {
              set({ bet: 0, error: 'Invalid bet amount.' });
              return;
            }
            const amount = round2(b);
            let error: string | null = null;
            if (amount < 0) {
              error = 'Bet amount cannot be negative.';
            } else if (amount > 0 && amount < MIN_BET) {
              error = `Minimum bet is $${MIN_BET}.00`;
            } else if (amount > MAX_BET) {
              error = `Maximum bet is $${MAX_BET}.00`;
            }
            set({ bet: amount, error });
          },

          setDifficulty: (d) => {
            const current = get();
            if (current.status !== 'idle' && current.status !== 'settled') return;
            const newBoard = generateSnakesBoard(d);
            set({
              difficulty: d,
              board: newBoard.tiles,
              snakePositions: newBoard.snakePositions,
              tokenPosition: 0,
              highlightIndex: null,
              error: null,
            });
          },

          toggleTurbo: () => set((s) => ({ turbo: !s.turbo })),

          hydrate: async (force?: boolean) => {
            const isDemo = isDemoSession();
            const hasUser = getPlatform().session.hasUser();

            if (isDemo || !hasUser) {
              set({ isHydrating: false });
              return;
            }

            if (activeHydratePromise) {
              return activeHydratePromise;
            }

            if (!force && Date.now() - lastHydrateTimestamp < HYDRATE_COOLDOWN_MS) {
              return;
            }

            activeHydratePromise = (async () => {
              set({ isHydrating: true, error: null });
              try {
                const res = await fetchActiveSnakesGame();
                lastHydrateTimestamp = Date.now();
                const rawData: any = res?.data ?? res;
                const active = rawData?.gameId ? rawData : rawData?.data ?? null;
                clearFairRoundsFor(SNAKES_GAME_ID);
                if (active && active.status === 'ACTIVE') {
                  beginServerFairRound(SNAKES_GAME_ID, active.gameId);
                  applyServerState(active);
                  if (active.wallet?.balance != null) {
                    syncUserBalance(active.wallet.balance);
                  }
                } else if (get().status === 'playing') {
                  get().reset();
                }
              } catch (err: any) {
                console.warn('Could not hydrate active snakes game:', err?.message);
              } finally {
                set({ isHydrating: false });
                activeHydratePromise = null;
              }
            })();

            return activeHydratePromise;
          },

          startRound: async () => {
            const state = get();
            if ((state.status !== 'idle' && state.status !== 'settled') || state.isSubmitting || state.isHydrating) return;
            if (
              state.bet === null ||
              state.bet === undefined ||
              typeof state.bet !== 'number' ||
              Number.isNaN(state.bet) ||
              !Number.isFinite(state.bet) ||
              state.bet < MIN_BET ||
              state.bet > MAX_BET
            ) {
              set({ error: `Bet amount must be between $${MIN_BET} and $${MAX_BET}.` });
              return;
            }
            set({ error: null, isSubmitting: true });

            const isDemo = isDemoSession();
            const hasUser = getPlatform().session.hasUser();

            // Real Server Session
            if (!isDemo && hasUser) {
              try {
                const response = await createSnakesBet({
                  betAmount: state.bet,
                  difficulty: state.difficulty,
                });
                const rawData: any = response?.data ?? response;
                const payload: SnakesGameResponseData = rawData?.gameId ? rawData : rawData?.data ?? rawData;
                if (!payload || !payload.gameId) {
                  throw new Error(response?.message || 'Failed to start game from server.');
                }

                beginServerFairRound(SNAKES_GAME_ID, payload.gameId);

                // If game was resumed mid-round
                if (payload.status === 'ACTIVE' && payload.currentRollNumber > 1) {
                  applyServerState(payload);
                  if (payload.wallet?.balance != null) {
                    syncUserBalance(payload.wallet.balance);
                  }
                  return;
                }

                if (payload.wallet?.balance != null) {
                  syncUserBalance(payload.wallet.balance);
                } else {
                  adjustUserBalance(-state.bet);
                }

                // Set initial visual dice roll
                set({
                  status: 'rolling',
                  activeGameId: payload.gameId,
                  tokenPosition: 0,
                  highlightIndex: 0,
                  dice: payload.dice,
                  currentRollNumber: 1,
                  accumulatedMultiplier: 0,
                  currentRoundRolls: [],
                  lastResult: null,
                });

                if (!state.turbo) {
                  await sleep(500);
                }

                set({ status: 'stepping' });
                await animateSteps(payload.stepPath, state.turbo);

                const serverFairSeeds: FairSeedInfo = {
                  clientSeed: payload.clientSeed,
                  serverSeedHash: payload.serverSeedHash,
                  serverSeed: payload.serverSeed ?? null,
                  nonce: payload.nonce,
                  source: 'server',
                };

                const { tiles, snakePositions } = generateSnakesBoard(payload.difficulty);
                const hitPos = payload.tokenPosition;
                const updatedTiles = tiles.map((t) =>
                  t.index === hitPos
                    ? { ...t, revealed: true, hitCount: 1 }
                    : t
                );

                if (payload.status === 'BITTEN') {
                  set({
                    board: updatedTiles,
                    tokenPosition: hitPos,
                  });
                  handleRoundLoss(
                    payload.gameId,
                    payload.betAmount,
                    hitPos,
                    payload.rolls,
                    snakePositions,
                    serverFairSeeds
                  );
                } else {
                  set({
                    board: updatedTiles,
                    tokenPosition: hitPos,
                    accumulatedMultiplier: payload.accumulatedMultiplier,
                    currentRoundRolls: payload.rolls,
                    status: 'playing',
                  });
                }
              } catch (err: any) {
                const msg =
                  err?.response?.data?.message ??
                  err?.response?.data?.error ??
                  err?.message ??
                  'Failed to place bet';

                if (typeof msg === 'string' && /active snakes game/i.test(msg)) {
                  set({ error: null, isSubmitting: false });
                  await get().hydrate(true);
                  return;
                }
                set({ error: msg, status: 'idle' });
              } finally {
                set({ isSubmitting: false });
              }
              return;
            }

            // Demo Mode (Local Provably Fair Simulation)
            const ok = getPlatform().wallet.deduct(state.bet);
            if (!ok) {
              set({ error: 'Insufficient balance', isSubmitting: false });
              return;
            }

            const fair = beginFairRound(SNAKES_GAME_ID);
            currentFairSeeds = fair.seeds ?? null;
            const { tiles, snakePositions } = generateSnakesBoard(state.difficulty);

            const dice = rollTwoDice(fair.random);
            const diceSum = dice[0] + dice[1];
            const destinationPos = diceSum - 1;
            const stepPath = getStepPath(diceSum);

            set({
              status: 'rolling',
              board: tiles,
              snakePositions,
              tokenPosition: 0,
              highlightIndex: 0,
              currentRollNumber: 1,
              dice,
              accumulatedMultiplier: 0,
              currentRoundRolls: [],
              lastResult: null,
            });

            if (!state.turbo) {
              await sleep(600);
            }

            set({ status: 'stepping' });
            await animateSteps(stepPath, state.turbo);

            const landedTile = tiles[destinationPos]!;
            const updatedTiles = tiles.map((t) =>
              t.index === destinationPos
                ? { ...t, revealed: true, hitCount: t.hitCount + 1 }
                : t,
            );

            if (landedTile.type === 'snake') {
              const rollRecord: SnakesRoll = {
                rollNumber: 1,
                dice,
                sum: diceSum,
                fromPosition: 0,
                toPosition: destinationPos,
                landedType: 'snake',
                tileMultiplier: 0,
                accumulatedMultiplier: 0,
                payout: 0,
              };
              set({ board: updatedTiles, tokenPosition: destinationPos, isSubmitting: false });
              handleRoundLoss(uid(), state.bet, destinationPos, [rollRecord], snakePositions, currentFairSeeds);
            } else {
              const tileMult = landedTile.multiplier;
              const accumulatedMultiplier = tileMult;
              const rollRecord: SnakesRoll = {
                rollNumber: 1,
                dice,
                sum: diceSum,
                fromPosition: 0,
                toPosition: destinationPos,
                landedType: 'multiplier',
                tileMultiplier: tileMult,
                accumulatedMultiplier,
                payout: round2(state.bet * accumulatedMultiplier),
              };

              set({
                board: updatedTiles,
                tokenPosition: destinationPos,
                accumulatedMultiplier,
                currentRoundRolls: [rollRecord],
                status: 'playing',
                isSubmitting: false,
              });
            }
          },

          rollAgain: async () => {
            const state = get();
            if (state.status !== 'playing' || state.isSubmitting) return;
            set({ error: null, isSubmitting: true });

            const isDemo = isDemoSession();
            const hasUser = getPlatform().session.hasUser();

            // Real Server Session
            if (!isDemo && hasUser && state.activeGameId) {
              try {
                const response = await rollSnakesAgain({
                  gameId: state.activeGameId,
                });
                const rawData: any = response?.data ?? response;
                const payload: SnakesGameResponseData = rawData?.gameId ? rawData : rawData?.data ?? rawData;
                if (!payload || !payload.gameId) {
                  throw new Error(response?.message || 'Server returned empty roll payload.');
                }

                set({
                  status: 'rolling',
                  tokenPosition: 0,
                  highlightIndex: 0,
                  dice: payload.dice,
                  currentRollNumber: payload.currentRollNumber,
                });

                if (!state.turbo) {
                  await sleep(600);
                }

                set({ status: 'stepping' });
                await animateSteps(payload.stepPath, state.turbo);

                const hitPos = payload.tokenPosition;
                const updatedTiles = state.board.map((t) =>
                  t.index === hitPos
                    ? { ...t, revealed: true, hitCount: t.hitCount + 1 }
                    : t
                );

                const serverFairSeeds: FairSeedInfo = {
                  clientSeed: payload.clientSeed,
                  serverSeedHash: payload.serverSeedHash,
                  serverSeed: payload.serverSeed ?? null,
                  nonce: payload.nonce,
                  source: 'server',
                };

                if (payload.status === 'BITTEN') {
                  set({
                    board: updatedTiles,
                    tokenPosition: hitPos,
                  });
                  handleRoundLoss(
                    payload.gameId,
                    payload.betAmount,
                    hitPos,
                    payload.rolls,
                    payload.snakePositions,
                    serverFairSeeds
                  );
                } else if (payload.status === 'COMPLETED') {
                  set({
                    board: updatedTiles,
                    tokenPosition: hitPos,
                    accumulatedMultiplier: payload.accumulatedMultiplier,
                    currentRoundRolls: payload.rolls,
                  });
                  handleRoundWin(
                    payload.gameId,
                    payload.betAmount,
                    payload.accumulatedMultiplier,
                    hitPos,
                    payload.rolls,
                    payload.snakePositions,
                    'max_rolls',
                    serverFairSeeds,
                    payload.wallet
                  );
                } else {
                  set({
                    board: updatedTiles,
                    tokenPosition: hitPos,
                    accumulatedMultiplier: payload.accumulatedMultiplier,
                    currentRoundRolls: payload.rolls,
                    status: 'playing',
                  });
                }
              } catch (err: any) {
                const msg =
                  err?.response?.data?.message ??
                  err?.response?.data?.error ??
                  err?.message ??
                  'Failed to roll again';
                set({ error: msg, status: 'playing' });
              } finally {
                set({ isSubmitting: false });
              }
              return;
            }

            // Demo Mode
            const nextRollNumber = state.currentRollNumber + 1;
            const dice = rollTwoDice();
            const diceSum = dice[0] + dice[1];
            const destinationPos = diceSum - 1;
            const stepPath = getStepPath(diceSum);

            set({
              status: 'rolling',
              tokenPosition: 0,
              highlightIndex: 0,
              dice,
              currentRollNumber: nextRollNumber,
            });

            if (!state.turbo) {
              await sleep(600);
            }

            set({ status: 'stepping' });
            await animateSteps(stepPath, state.turbo);

            const landedTile = state.board[destinationPos]!;
            const updatedTiles = state.board.map((t) =>
              t.index === destinationPos
                ? { ...t, revealed: true, hitCount: t.hitCount + 1 }
                : t,
            );

            if (landedTile.type === 'snake') {
              const rollRecord: SnakesRoll = {
                rollNumber: nextRollNumber,
                dice,
                sum: diceSum,
                fromPosition: 0,
                toPosition: destinationPos,
                landedType: 'snake',
                tileMultiplier: 0,
                accumulatedMultiplier: 0,
                payout: 0,
              };
              const rolls = [...state.currentRoundRolls, rollRecord];
              set({ board: updatedTiles, tokenPosition: destinationPos, isSubmitting: false });
              handleRoundLoss(uid(), state.bet, destinationPos, rolls, state.snakePositions, currentFairSeeds);
            } else {
              const tileMult = landedTile.multiplier;
              const newAccumulated = round2(state.accumulatedMultiplier * tileMult);
              const rollRecord: SnakesRoll = {
                rollNumber: nextRollNumber,
                dice,
                sum: diceSum,
                fromPosition: 0,
                toPosition: destinationPos,
                landedType: 'multiplier',
                tileMultiplier: tileMult,
                accumulatedMultiplier: newAccumulated,
                payout: round2(state.bet * newAccumulated),
              };
              const rolls = [...state.currentRoundRolls, rollRecord];

              if (nextRollNumber >= MAX_ROLLS) {
                set({
                  board: updatedTiles,
                  tokenPosition: destinationPos,
                  accumulatedMultiplier: newAccumulated,
                  currentRoundRolls: rolls,
                  isSubmitting: false,
                });
                handleRoundWin(
                  uid(),
                  state.bet,
                  newAccumulated,
                  destinationPos,
                  rolls,
                  state.snakePositions,
                  'max_rolls',
                  currentFairSeeds
                );
              } else {
                set({
                  board: updatedTiles,
                  tokenPosition: destinationPos,
                  accumulatedMultiplier: newAccumulated,
                  currentRoundRolls: rolls,
                  status: 'playing',
                  isSubmitting: false,
                });
              }
            }
          },

          cashOut: async () => {
            const state = get();
            if (state.status !== 'playing' || state.accumulatedMultiplier <= 0 || state.isSubmitting) return;

            set({ status: 'settling', isSubmitting: true, error: null });

            const isDemo = isDemoSession();
            const hasUser = getPlatform().session.hasUser();

            // Real Server Cashout
            if (!isDemo && hasUser && state.activeGameId) {
              try {
                const response = await cashOutSnakesBet({
                  gameId: state.activeGameId,
                });
                const rawData: any = response?.data ?? response;
                const payload: SnakesGameResponseData = rawData?.gameId ? rawData : rawData?.data ?? rawData;
                if (!payload || !payload.gameId) {
                  throw new Error(response?.message || 'Cashout failed.');
                }

                const serverFairSeeds: FairSeedInfo = {
                  clientSeed: payload.clientSeed,
                  serverSeedHash: payload.serverSeedHash,
                  serverSeed: payload.serverSeed ?? null,
                  nonce: payload.nonce,
                  source: 'server',
                };

                handleRoundWin(
                  payload.gameId,
                  payload.betAmount,
                  payload.accumulatedMultiplier,
                  payload.tokenPosition,
                  payload.rolls,
                  payload.snakePositions,
                  'cashout',
                  serverFairSeeds,
                  payload.wallet
                );
              } catch (err: any) {
                const msg =
                  err?.response?.data?.message ??
                  err?.response?.data?.error ??
                  err?.message ??
                  'Failed to cash out';
                set({ error: msg, status: 'playing' });
              } finally {
                set({ isSubmitting: false });
              }
              return;
            }

            // Demo Cashout
            handleRoundWin(
              uid(),
              state.bet,
              state.accumulatedMultiplier,
              state.tokenPosition,
              state.currentRoundRolls,
              state.snakePositions,
              'cashout',
              currentFairSeeds
            );
            set({ isSubmitting: false });
          },

          fetchHistoryPage: async (pageIndex: number, force?: boolean) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;
            if (
              pageIndex === 0 &&
              !force &&
              lastHistoryResult &&
              Date.now() - lastHistoryPage0Time < 2500
            ) {
              return lastHistoryResult;
            }

            const promise = (async () => {
              try {
                const response = await fetchSnakesHistory({ page: pageIndex + 1, limit: 10 });
                const envelope = response.data;
                const items = envelope?.items ?? [];
                const totalPages = envelope?.pagination?.totalPages ?? 1;

                set({
                  historyCount: envelope?.pagination?.total ?? 0,
                  historyWinCount: envelope?.summary?.winsCount ?? 0,
                  historyWinsPercentage: envelope?.summary?.winPercentage ?? 0,
                  historyBestScore: envelope?.summary?.bestScore != null ? envelope.summary.bestScore.toFixed(2) : '0.00',
                  ...(pageIndex === 0 ? { history: items } : {}),
                });

                const result = { items, totalPages };
                if (pageIndex === 0) {
                  lastHistoryPage0Time = Date.now();
                  lastHistoryResult = result;
                }
                return result;
              } catch (error) {
                console.error('Failed to fetch Snakes history:', error);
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

          reset: () => {
            const state = get();
            if (state.status === 'rolling' || state.status === 'stepping') return;
            const newBoard = generateSnakesBoard(state.difficulty);
            set({
              status: 'idle',
              activeGameId: null,
              board: newBoard.tiles,
              snakePositions: newBoard.snakePositions,
              tokenPosition: 0,
              highlightIndex: null,
              currentRollNumber: 0,
              accumulatedMultiplier: 0,
              currentRoundRolls: [],
              lastResult: null,
              error: null,
            });
          },

          clearError: () => set({ error: null }),
        };
      },
      {
        name: 'winpeer-snakes-ui',
        version: 1,
        migrate: (persistedState) => persistedState as any,
        partialize: (s) => ({
          bet: s.bet,
          difficulty: s.difficulty,
          turbo: s.turbo,
          history: s.history.slice(0, HISTORY_SIZE),
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useSnakesStore.getState();
  store.reset();
  if (enabled) {
    useSnakesStore.setState({ demoHistory: [] });
  } else {
    useSnakesStore.setState({ history: [] });
    if (getPlatform().session.isAuthed?.() || getPlatform().session.hasUser?.()) {
      void store.hydrate();
    }
  }
}, SNAKES_GAME_ID);

