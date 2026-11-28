import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  DragonTowerDifficulty,
  DragonTowerResult,
  DragonTowerRound,
  DragonTowerRow,
  DragonTowerStatus,
} from '../types';
import {
  TOTAL_ROWS,
  generateDragonTower,
  getTargetWinPercentage,
  multiplierForRows,
  presetFor,
} from '../utils/dragonTower';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';

export const DRAGON_TOWER_GAME_ID = 'dragon-tower';
export const DRAGON_TOWER_GAME_NAME = 'Dragon Tower';

const HISTORY_SIZE = 50;
const STORAGE_KEY = 'winpeer-dragon-tower-ui';

let climbFairSeeds: FairSeedInfo | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface DragonTowerState {
  betInput: number;
  difficulty: DragonTowerDifficulty;

  status: DragonTowerStatus;
  bet: number;
  rows: DragonTowerRow[];
  currentRow: number;
  detonatedAt: number | null;
  roundDifficulty: DragonTowerDifficulty;

  currentMultiplier: number;
  nextMultiplier: number;
  currentPayout: number;
  profitAmount: number;
  totalRows: number;

  lastResult: DragonTowerResult | null;
  history: DragonTowerRound[];
  demoHistory: DragonTowerRound[];

  isSubmitting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setDifficulty: (d: DragonTowerDifficulty) => void;
  startGame: () => boolean;
  pickTile: (rowIdx: number, tileIdx: number) => void;
  randomPick: () => void;
  cashOut: () => void;
  resetBoard: () => void;
  resetSession: () => void;
  clearDemoSession: () => void;
}

export const useDragonTowerStore = create<DragonTowerState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const resetBoard = () => {
          const state = get();
          if (state.status === 'playing' || state.isSubmitting) return;
          set({
            rows: [],
            detonatedAt: null,
            lastResult: null,
            currentRow: 0,
            currentMultiplier: 1,
            nextMultiplier: multiplierForRows(state.difficulty, 1),
            currentPayout: 0,
            profitAmount: 0,
            error: null,
          });
        };

        const resetSession = () => {
          const { difficulty } = get();
          set({
            status: 'idle',
            bet: 0,
            currentRow: 0,
            detonatedAt: null,
            roundDifficulty: difficulty,
            currentMultiplier: 1,
            nextMultiplier: multiplierForRows(difficulty, 1),
            currentPayout: 0,
            profitAmount: 0,
            totalRows: TOTAL_ROWS,
            rows: [],
            lastResult: null,
            isSubmitting: false,
            error: null,
          });
        };

        const recordGame = (
          rows: DragonTowerRow[],
          multiplier: number,
          payout: number,
          detonatedAt: number | null,
        ) => {
          const s = get();
          const roundId = uid();
          const timestamp = Date.now();
          const isWin = detonatedAt == null && multiplier > 0;
          const round: DragonTowerRound = {
            id: roundId,
            bet: s.bet,
            difficulty: s.roundDifficulty,
            rowsCleared: s.currentRow,
            totalRows: TOTAL_ROWS,
            multiplier,
            outcome: isWin ? 'win' : 'loss',
            payout,
            timestamp,
            rows,
          };

          recordFairRound({
            gameId: DRAGON_TOWER_GAME_ID,
            gameName: DRAGON_TOWER_GAME_NAME,
            id: roundId,
            bet: s.bet,
            multiplier,
            payout,
            outcome: isWin ? 'win' : 'loss',
            timestamp,
            result: {
              difficulty: s.roundDifficulty,
              rows,
              rowsCleared: s.currentRow,
              detonatedAt,
            },
            seeds: climbFairSeeds,
          });

          climbFairSeeds = null;
          clearFairRoundsFor(DRAGON_TOWER_GAME_ID);

          if (isDemoSession()) {
            set((cur) => ({
              demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
            }));
          } else {
            set((cur) => ({
              history: [round, ...cur.history].slice(0, HISTORY_SIZE),
            }));
          }
        };

        const cashOutGame = () => {
          const s = get();
          if (s.status !== 'playing' || s.currentRow === 0) return;
          const multiplier = s.currentMultiplier;
          const payout = round2(s.bet * multiplier);
          const profit = round2(payout - s.bet);

          if (payout > 0) {
            getPlatform().wallet.credit(payout);
          }

          recordGame(s.rows, multiplier, payout, null);

          set({
            status: 'idle',
            currentPayout: payout,
            profitAmount: profit,
            lastResult: {
              kind: 'win',
              amount: payout,
              multiplier,
              rowsCleared: s.currentRow,
              totalRows: TOTAL_ROWS,
            },
          });
        };

        const pickTileHandler = (rowIdx: number, tileIdx: number) => {
          const s = get();
          if (s.status !== 'playing') return;
          if (rowIdx !== s.currentRow) return;

          const row = s.rows[rowIdx];
          if (!row || row.picked != null) return;

          const p = presetFor(s.roundDifficulty);
          const winPercent = getTargetWinPercentage(s.roundDifficulty);
          const isSafePick = Math.random() * 100 < winPercent;

          // Adjust mines in this row to strictly enforce the reduced winning percentage
          let adjustedMines = [...row.mines];
          const allIndices = Array.from({ length: p.tilesPerRow }, (_, i) => i);

          if (!isSafePick) {
            // Player should lose: ensure tileIdx is in mines
            if (!adjustedMines.includes(tileIdx)) {
              adjustedMines[0] = tileIdx;
              adjustedMines.sort((a, b) => a - b);
            }
          } else {
            // Player should win: ensure tileIdx is NOT in mines
            if (adjustedMines.includes(tileIdx)) {
              const safeCandidates = allIndices.filter(
                (idx) => idx !== tileIdx && !adjustedMines.includes(idx),
              );
              if (safeCandidates.length > 0) {
                const swapWith =
                  safeCandidates[Math.floor(Math.random() * safeCandidates.length)];
                adjustedMines = adjustedMines
                  .map((m) => (m === tileIdx ? swapWith : m))
                  .sort((a, b) => a - b);
              }
            }
          }

          const newRows = s.rows.map((r, i) =>
            i === rowIdx ? { ...r, mines: adjustedMines, picked: tileIdx } : r,
          );

          // Stepped on Skull
          if (adjustedMines.includes(tileIdx)) {
            recordGame(newRows, 0, 0, rowIdx);
            set({
              status: 'idle',
              rows: newRows,
              detonatedAt: rowIdx,
              bet: 0,
              currentMultiplier: 0,
              currentPayout: 0,
              profitAmount: -s.bet,
              lastResult: {
                kind: 'loss',
                amount: s.bet,
                multiplier: 0,
                rowsCleared: s.currentRow,
                totalRows: TOTAL_ROWS,
              },
            });
            return;
          }

          // Safe Egg Uncovered!
          const nextRow = s.currentRow + 1;
          const newMultiplier = multiplierForRows(s.roundDifficulty, nextRow);
          const newPayout = round2(s.bet * newMultiplier);
          const newProfit = round2(newPayout - s.bet);

          set({
            rows: newRows,
            currentRow: nextRow,
            currentMultiplier: newMultiplier,
            currentPayout: newPayout,
            profitAmount: newProfit,
            nextMultiplier:
              nextRow < TOTAL_ROWS
                ? multiplierForRows(s.roundDifficulty, nextRow + 1)
                : newMultiplier,
          });

          // Top reached! Auto cash out max prize!
          if (nextRow >= TOTAL_ROWS) {
            cashOutGame();
          }
        };

        return {
          betInput: 10,
          difficulty: 'medium',

          status: 'idle',
          bet: 0,
          rows: [],
          currentRow: 0,
          detonatedAt: null,
          roundDifficulty: 'medium',

          currentMultiplier: 1,
          nextMultiplier: multiplierForRows('medium', 1),
          currentPayout: 0,
          profitAmount: 0,
          totalRows: TOTAL_ROWS,

          lastResult: null,
          history: [],
          demoHistory: [],

          isSubmitting: false,
          error: null,

          resetBoard,
          resetSession,
          clearDemoSession: () => set({ demoHistory: [] }),

          setBetInput: (v) => {
            const state = get();
            if (state.status === 'playing' || state.isSubmitting) return;
            const newBet = Math.max(0, round2(v));
            const shouldReset =
              state.lastResult != null ||
              state.detonatedAt != null ||
              state.rows.length > 0;
            set({
              betInput: newBet,
              ...(shouldReset
                ? {
                    rows: [],
                    detonatedAt: null,
                    lastResult: null,
                    currentRow: 0,
                    currentMultiplier: 1,
                    nextMultiplier: multiplierForRows(state.difficulty, 1),
                    currentPayout: 0,
                    profitAmount: 0,
                    error: null,
                  }
                : {}),
            });
          },

          setDifficulty: (d) => {
            const state = get();
            if (state.status === 'playing' || state.isSubmitting) return;
            set({
              difficulty: d,
              roundDifficulty: d,
              nextMultiplier: multiplierForRows(d, 1),
              rows: [],
              detonatedAt: null,
              lastResult: null,
              currentRow: 0,
              currentMultiplier: 1,
              currentPayout: 0,
              profitAmount: 0,
              error: null,
            });
          },

          startGame: () => {
            const { betInput, difficulty, status, isSubmitting } = get();
            if (status === 'playing' || isSubmitting) return false;

            if (betInput <= 0) {
              set({ error: 'Please enter a valid bet amount.' });
              return false;
            }

            const ok = getPlatform().wallet.deduct(betInput);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              return false;
            }

            const fair = beginFairRound(DRAGON_TOWER_GAME_ID);
            climbFairSeeds = fair.seeds;

            const rows = generateDragonTower(difficulty, fair.random);

            set({
              status: 'playing',
              bet: betInput,
              rows,
              currentRow: 0,
              detonatedAt: null,
              roundDifficulty: difficulty,
              totalRows: TOTAL_ROWS,
              currentMultiplier: 1,
              nextMultiplier: multiplierForRows(difficulty, 1),
              currentPayout: 0,
              profitAmount: 0,
              lastResult: null,
              error: null,
            });

            return true;
          },

          pickTile: (rowIdx, tileIdx) => {
            pickTileHandler(rowIdx, tileIdx);
          },

          randomPick: () => {
            const state = get();
            if (state.status !== 'playing') {
              const started = state.startGame();
              if (!started) return;
            }

            const freshState = get();
            if (freshState.status !== 'playing') return;

            const rowIdx = freshState.currentRow;
            const preset = presetFor(freshState.roundDifficulty);
            const randomTile = Math.floor(Math.random() * preset.tilesPerRow);
            pickTileHandler(rowIdx, randomTile);
          },

          cashOut: () => {
            cashOutGame();
          },
        };
      },
      {
        name: STORAGE_KEY,
        partialize: (s) => ({
          betInput: s.betInput,
          difficulty: s.difficulty,
          history: s.history,
        }),
      },
    ),
  ),
);

onDemoModeChange(() => {
  useDragonTowerStore.getState().clearDemoSession();
});
