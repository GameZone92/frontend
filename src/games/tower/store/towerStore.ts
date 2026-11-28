import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  TowerDifficulty,
  TowerResult,
  TowerRound,
  TowerRow,
  TowerStatus,
} from '../types';
import {
  cashOutTowerGame,
  fetchActiveTowerGame,
  fetchTowerGameHistory,
  pickTowerTile,
  placeTowerBet,
  type BackendTowerGameStatus,
  type TowerBackendRoundState,
  type TowerGameResponseData,
  type TowerHistoryRecord,
} from '../api';
import { TOTAL_ROWS, generateTower, multiplierForRows } from '../utils/tower';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { TOWER_GAME_ID, TOWER_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;
const STORAGE_KEY = 'winpeer-tower-ui';

let activePage0Promise: Promise<{ items: TowerRound[]; totalPages: number } | null> | null = null;

/** Seeds of the climb in progress, for the snapshot recorded when it settles. */
let climbFairSeeds: FairSeedInfo | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function parseTimestamp(value?: string | null): number {
  if (!value) return Date.now();
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

function normalizeDifficulty(value: string): TowerDifficulty {
  return String(value ?? 'medium').trim().toLowerCase() as TowerDifficulty;
}

function isSettledStatus(
  status: BackendTowerGameStatus,
): status is 'CASHED_OUT' | 'LOST' | 'COMPLETED' {
  return status === 'CASHED_OUT' || status === 'LOST' || status === 'COMPLETED';
}

function isFinishedStatus(status: BackendTowerGameStatus): status is 'CASHED_OUT' | 'LOST' | 'COMPLETED' {
  return status !== 'ACTIVE';
}

function mapHistoryRecord(row: TowerHistoryRecord): TowerRound | null {
  if (!isSettledStatus(row.status)) return null;

  const isLoss = row.status === 'LOST';
  const bet = round2(toNumber(row.bet_amount));
  const multiplier = isLoss ? 0 : round2(toNumber(row.current_multiplier, 1));
  const payout = isLoss ? 0 : round2(toNumber(row.payout_amount));
  const rowsCleared = Math.max(0, Math.round(toNumber(row.current_round)));
  const totalRows = Math.max(1, Math.round(toNumber(row.total_rounds, TOTAL_ROWS)));
  // Keep the picks and trap layout so the Verify view can redraw the climb.
  const hasRoundData = Array.isArray(row.rounds) && row.rounds.length > 0;
  const failedIdx = row.rounds?.findIndex((r) => r.status === 'FAILED') ?? -1;

  return {
    id: row.id,
    bet,
    difficulty: normalizeDifficulty(row.difficulty),
    rowsCleared,
    totalRows,
    multiplier,
    outcome: isLoss ? 'loss' : 'win',
    payout,
    timestamp: parseTimestamp(row.completed_at ?? row.created_at),
    rows: hasRoundData ? buildRows(row.rounds, row.tower_layout, totalRows) : undefined,
    detonatedAt: isLoss ? (failedIdx >= 0 ? failedIdx : rowsCleared) : null,
    serverSeed: (row as any).revealed_server_seed ?? (row as any).server_seed ?? null,
    serverSeedHash: (row as any).server_seed_hash ?? undefined,
    clientSeed: (row as any).client_seed ?? undefined,
    nonce: (row as any).nonce != null ? Number((row as any).nonce) : undefined,
  };
}

function mapHistory(rows: TowerHistoryRecord[]): TowerRound[] {
  return rows
    .map(mapHistoryRecord)
    .filter((row): row is TowerRound => row !== null)
    .slice(0, HISTORY_SIZE);
}

function emptyRows(totalRows: number): TowerRow[] {
  return Array.from({ length: totalRows }, () => ({
    mines: [],
    picked: null,
  }));
}

function buildRows(
  rounds: TowerBackendRoundState[] | undefined,
  layout: number[][] | null | undefined,
  totalRows: number,
  fallbackRows: TowerRow[] = [],
): TowerRow[] {
  return Array.from({ length: totalRows }, (_, rowIdx) => ({
    mines: layout?.[rowIdx] ?? fallbackRows[rowIdx]?.mines ?? [],
    picked: rounds?.[rowIdx]?.selectedTile ?? null,
  }));
}

function mapRows(
  data: TowerGameResponseData,
  totalRows: number,
  fallbackRows: TowerRow[] = [],
): TowerRow[] {
  return buildRows(data.rounds, data.towerLayout, totalRows, fallbackRows);
}

function mapGameState(
  data: TowerGameResponseData,
  fallbackRows: TowerRow[] = [],
) {
  const difficulty = normalizeDifficulty(data.difficulty);
  const totalRows = Math.max(1, Math.round(toNumber(data.totalRounds, TOTAL_ROWS)));
  const currentRow = Math.max(0, Math.round(toNumber(data.currentRound)));
  const bet = round2(toNumber(data.betAmount));
  const currentMultiplier = round2(toNumber(data.currentMultiplier, 1));
  const nextMultiplier = round2(toNumber(data.nextMultiplier, 1));
  const currentPayout = round2(toNumber(data.payoutAmount, 0));
  const profitAmount = round2(toNumber(data.profitAmount, 0));

  return {
    status: 'playing' as TowerStatus,
    gameId: data.gameId,
    difficulty,
    bet,
    rows: mapRows(data, totalRows, fallbackRows),
    currentRow,
    detonatedAt: null,
    roundDifficulty: difficulty,
    currentMultiplier,
    nextMultiplier,
    currentPayout,
    profitAmount,
    totalRows,
    towerLayout: data.towerLayout ?? null,
    rounds: data.rounds ?? [],
    gameHash: data.gameHash,
    clientSeed: data.clientSeed,
    nonce: Math.round(toNumber(data.nonce)),
    completedAt: data.completedAt ? parseTimestamp(data.completedAt) : null,
    lastResult: null,
    error: null,
  };
}

function mapFinishedState(
  state: ReturnType<typeof mapGameState>,
  data: TowerGameResponseData,
  outcome: 'win' | 'loss',
) {
  const currentRow = Math.max(0, Math.round(toNumber(data.currentRound, state.currentRow)));
  const totalRows = Math.max(1, Math.round(toNumber(data.totalRounds, state.totalRows)));
  const currentMultiplier = outcome === 'loss' ? 0 : round2(toNumber(data.currentMultiplier, state.currentMultiplier));
  const payoutAmount = outcome === 'loss' ? 0 : round2(toNumber(data.payoutAmount, state.currentPayout));
  const profitAmount = outcome === 'loss' ? 0 : round2(toNumber(data.profitAmount, state.profitAmount));
  const rowsCleared = currentRow;
  const failedRoundIndex = data.rounds?.findIndex((round) => round.status === 'FAILED') ?? -1;

  return {
    status: 'idle' as TowerStatus,
    gameId: null,
    difficulty: state.difficulty,
    bet: 0,
    rows: mapRows(data, totalRows, state.rows),
    currentRow,
    detonatedAt: outcome === 'loss' ? Math.max(0, failedRoundIndex) : null,
    roundDifficulty: state.roundDifficulty,
    currentMultiplier,
    nextMultiplier: 1,
    currentPayout: payoutAmount,
    profitAmount,
    totalRows,
    towerLayout: data.towerLayout ?? state.towerLayout,
    rounds: mapRows(data, totalRows, state.rows).map((_, rowIdx) => ({
      round: rowIdx + 1,
      status: data.rounds?.[rowIdx]?.status ?? 'PENDING',
      selectedTile: data.rounds?.[rowIdx]?.selectedTile ?? null,
      result: data.rounds?.[rowIdx]?.result ?? null,
      multiplier: data.rounds?.[rowIdx]?.multiplier ?? null,
    })),
    gameHash: data.gameHash ?? state.gameHash,
    clientSeed: data.clientSeed ?? state.clientSeed,
    nonce: Math.round(toNumber(data.nonce, state.nonce ?? 0)),
    completedAt: data.completedAt ? parseTimestamp(data.completedAt) : Date.now(),
    lastResult: {
      kind: outcome,
      amount: payoutAmount,
      multiplier: currentMultiplier,
      rowsCleared,
      totalRows,
    },
    error: null,
  };
}

export interface TowerState {
  betInput: number;
  difficulty: TowerDifficulty;

  status: TowerStatus;
  bet: number;
  rows: TowerRow[];
  currentRow: number;
  detonatedAt: number | null;
  roundDifficulty: TowerDifficulty;

  gameId: string | null;
  totalRows: number;
  currentMultiplier: number;
  nextMultiplier: number;
  currentPayout: number;
  profitAmount: number;
  towerLayout: number[][] | null;
  rounds: TowerBackendRoundState[];
  gameHash: string | null;
  clientSeed: string | null;
  nonce: number | null;
  completedAt: number | null;

  lastResult: TowerResult | null;
  history: TowerRound[];
  demoHistory: TowerRound[];

  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setDifficulty: (d: TowerDifficulty) => void;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: TowerRound[]; totalPages: number } | null>;
  startGame: () => Promise<void>;
  startClimbAndPickTile: (tileIdx: number) => Promise<void>;
  pickTile: (rowIdx: number, tileIdx: number) => Promise<void>;
  cashOut: () => Promise<void>;
  clearError: () => void;
  clearDemoSession: () => void;
  resetSession: () => void;
}

export const useTowerStore = create<TowerState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const syncWallet = async () => {
          await getPlatform().session.refreshUser();
        };

        const setIdleState = () => {
          clearFairRoundsFor(TOWER_GAME_ID);
          const difficulty = get().difficulty;
          set({
            status: 'idle',
            bet: 0,
            rows: [],
            currentRow: 0,
            detonatedAt: null,
            roundDifficulty: difficulty,
            gameId: null,
            totalRows: TOTAL_ROWS,
            currentMultiplier: 1,
            nextMultiplier: multiplierForRows(difficulty, 1),
            currentPayout: 0,
            profitAmount: 0,
            towerLayout: null,
            rounds: [],
            gameHash: null,
            clientSeed: null,
            nonce: null,
            completedAt: null,
            lastResult: null,
            error: null,
          });
        };

        /** Snapshot for the Verify column, with the seeds the server disclosed. */
        const recordServerGame = (
          data: TowerGameResponseData,
          finished: ReturnType<typeof mapFinishedState>,
        ) => {
          const result = finished.lastResult;
          recordFairRound({
            gameId: TOWER_GAME_ID,
            gameName: TOWER_GAME_NAME,
            id: data.gameId,
            bet: round2(toNumber(data.betAmount)),
            multiplier: result.kind === 'loss' ? 0 : result.multiplier,
            payout: result.kind === 'loss' ? 0 : result.amount,
            outcome: result.kind,
            timestamp: finished.completedAt ?? Date.now(),
            result: {
              difficulty: finished.roundDifficulty,
              rows: finished.rows,
              rowsCleared: finished.currentRow,
              detonatedAt: finished.detonatedAt,
            },
            seeds:
              data.clientSeed && data.gameHash
                ? {
                    clientSeed: data.clientSeed,
                    serverSeedHash: data.gameHash,
                    serverSeed: (data as any).serverSeed ?? (data as any).server_seed ?? null,
                    nonce: Math.round(toNumber(data.nonce)),
                    source: 'server',
                  }
                : null,
          });
        };

        const settleServerGame = async (
          data: TowerGameResponseData,
          outcome: 'win' | 'loss',
        ) => {
          const mapped = mapGameState(data, get().rows);
          const finished = mapFinishedState(mapped, data, outcome);
          const finishedRound: TowerRound = {
            id: data.gameId || uid(),
            bet: round2(toNumber(data.betAmount, get().bet)),
            difficulty: finished.roundDifficulty,
            rowsCleared: finished.currentRow,
            totalRows: finished.totalRows,
            multiplier: finished.lastResult?.multiplier ?? (outcome === 'loss' ? 0 : finished.currentMultiplier),
            outcome,
            payout: finished.lastResult?.amount ?? (outcome === 'loss' ? 0 : finished.currentPayout),
            timestamp: finished.completedAt ?? Date.now(),
            rows: finished.rows,
            detonatedAt: finished.detonatedAt,
            serverSeedHash: data.gameHash ?? undefined,
            clientSeed: data.clientSeed ?? undefined,
            nonce: data.nonce != null ? Number(data.nonce) : undefined,
          };
          set({
            ...finished,
            history: [finishedRound, ...get().history].slice(0, HISTORY_SIZE),
          });
          recordServerGame(data, finished);
          clearFairRoundsFor(TOWER_GAME_ID);
          await syncWallet();
        };

        const applyGameResponse = async (data: TowerGameResponseData) => {
          if (isFinishedStatus(data.status)) {
            await settleServerGame(data, data.status === 'LOST' ? 'loss' : 'win');
            return;
          }
          if (data.status === 'ACTIVE') {
            beginServerFairRound(TOWER_GAME_ID, data.gameId);
          }
          set(mapGameState(data, get().rows));
        };

        // Demo session: the climb is resolved locally from the provably fair pair
        // and, like every demo round, is not added to the history.
        const startDemoGame = () => {
          const { betInput, difficulty } = get();
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return false;
          }

          const fair = beginFairRound(TOWER_GAME_ID);
          climbFairSeeds = fair.seeds;
          set({
            status: 'playing',
            gameId: null,
            bet: betInput,
            rows: generateTower(difficulty, fair.random),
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
        };

        const recordDemoGame = (
          rows: TowerRow[],
          multiplier: number,
          payout: number,
          detonatedAt: number | null,
        ) => {
          const s = get();
          const roundId = uid();
          const timestamp = Date.now();
          const round: TowerRound = {
            id: roundId,
            bet: s.bet,
            difficulty: s.roundDifficulty,
            rowsCleared: s.currentRow,
            totalRows: TOTAL_ROWS,
            multiplier,
            outcome: detonatedAt == null ? 'win' : 'loss',
            payout,
            timestamp,
            // Demo rounds are not kept in the fair-round store, so the history
            // row itself must carry the layout for the Verify view to draw it.
            rows,
            detonatedAt,
          };
          recordFairRound({
            gameId: TOWER_GAME_ID,
            gameName: TOWER_GAME_NAME,
            id: roundId,
            bet: s.bet,
            multiplier,
            payout,
            outcome: detonatedAt == null ? 'win' : 'loss',
            timestamp,
            result: { difficulty: s.roundDifficulty, rows, rowsCleared: s.currentRow, detonatedAt },
            seeds: climbFairSeeds,
          });
          climbFairSeeds = null;
          clearFairRoundsFor(TOWER_GAME_ID);
          set((cur) => ({
            demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
          }));
        };

        const cashOutDemoGame = () => {
          const s = get();
          const multiplier = multiplierForRows(s.roundDifficulty, s.currentRow);
          const payout = round2(s.bet * multiplier);
          getPlatform().wallet.credit(payout);
          recordDemoGame(s.rows, multiplier, payout, null);
          set({
            status: 'idle',
            bet: 0,
            currentMultiplier: multiplier,
            currentPayout: payout,
            completedAt: Date.now(),
            lastResult: {
              kind: 'win',
              amount: payout,
              multiplier,
              rowsCleared: s.currentRow,
              totalRows: TOTAL_ROWS,
            },
          });
        };

        const pickDemoTile = (rowIdx: number, tileIdx: number) => {
          const s = get();
          const row = s.rows[rowIdx];
          if (!row || row.picked != null) return;

          const newRows = s.rows.map((r, i) => (i === rowIdx ? { ...r, picked: tileIdx } : r));

          if (row.mines.includes(tileIdx)) {
            recordDemoGame(newRows, 0, 0, rowIdx);
            set({
              status: 'idle',
              rows: newRows,
              detonatedAt: rowIdx,
              bet: 0,
              currentMultiplier: 0,
              currentPayout: 0,
              completedAt: Date.now(),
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

          const nextRow = s.currentRow + 1;
          set({
            rows: newRows,
            currentRow: nextRow,
            currentMultiplier: multiplierForRows(s.roundDifficulty, nextRow),
            nextMultiplier:
              nextRow < TOTAL_ROWS ? multiplierForRows(s.roundDifficulty, nextRow + 1) : 1,
          });

          if (nextRow >= TOTAL_ROWS) cashOutDemoGame();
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

          gameId: null,
          totalRows: TOTAL_ROWS,
          currentMultiplier: 1,
          nextMultiplier: multiplierForRows('medium', 1),
          currentPayout: 0,
          profitAmount: 0,
          towerLayout: null,
          rounds: emptyRows(TOTAL_ROWS).map((_, rowIdx) => ({
            round: rowIdx + 1,
            status: 'PENDING',
            selectedTile: null,
            result: null,
            multiplier: null,
          })),
          gameHash: null,
          clientSeed: null,
          nonce: null,
          completedAt: null,

          lastResult: null,
          history: [],
          demoHistory: [],

          isHydrating: false,
          isSubmitting: false,
          error: null,

          clearDemoSession: () => set({ demoHistory: [] }),

          setBetInput: (v) => {
            const state = get();
            if (state.status === 'playing' || state.isSubmitting) return;
            set({ betInput: Math.max(0, round2(v)) });
          },

          setDifficulty: (d) => {
            const state = get();
            if (state.status === 'playing' || state.isSubmitting) return;
            set({ difficulty: d });
          },

          hydrate: async () => {
            if (get().isHydrating) return;

            if (isDemoSession() || !getPlatform().session.hasUser()) {
              // Keep a demo climb that is still in progress.
              if (get().status === 'playing' && get().gameId == null) return;
              set({
                isHydrating: false,
                isSubmitting: false,
                error: null,
              });
              setIdleState();
              return;
            }

            set({ isHydrating: true, error: null });

            try {
              const activeResponse = await fetchActiveTowerGame();
              const active = activeResponse.data;
              if (active) {
                clearFairRoundsFor(TOWER_GAME_ID);
                beginServerFairRound(TOWER_GAME_ID, active.gameId);
                await applyGameResponse(active);
              } else {
                clearFairRoundsFor(TOWER_GAME_ID);
                setIdleState();
              }
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to load Tower game.';
              set({ error: String(message) });
            } finally {
              set({ isHydrating: false });
            }
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession() || !getPlatform().session.hasUser()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await fetchTowerGameHistory(pageIndex + 1, 10);
                const rawItems = Array.isArray(response.data)
                  ? response.data
                  : Array.isArray((response as any).items)
                    ? (response as any).items
                    : [];
                const items = mapHistory(rawItems);
                const total = Number((response as any).total_count) || items.length;
                const totalPages = Math.max(1, Math.ceil(total / 10));

                if (pageIndex === 0) {
                  set({ history: items });
                }

                return { items, totalPages };
              } catch (error) {
                console.error('Failed to fetch Tower history:', error);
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
            const state = get();
            if (state.status !== 'idle' || state.isHydrating || state.isSubmitting) return;
            if (state.betInput <= 0) return;

            if (isDemoSession()) {
              startDemoGame();
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await placeTowerBet({
                betAmount: state.betInput,
                difficulty: state.difficulty,
              });
              const data = response.data;
              if (!data) {
                throw new Error('Unable to start Tower game.');
              }

              await applyGameResponse(data);
              if (data.status === 'ACTIVE') await syncWallet();
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to start Tower game.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          startClimbAndPickTile: async (tileIdx: number) => {
            const state = get();
            if (state.status === 'playing') {
              if (state.currentRow === 0) {
                await state.pickTile(0, tileIdx);
              }
              return;
            }
            if (state.status !== 'idle' || state.isHydrating || state.isSubmitting) return;
            if (state.betInput <= 0) return;

            if (isDemoSession()) {
              const started = startDemoGame();
              if (started) {
                pickDemoTile(0, tileIdx);
              }
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await placeTowerBet({
                betAmount: state.betInput,
                difficulty: state.difficulty,
              });
              const data = response.data;
              if (!data) {
                throw new Error('Unable to start Tower game.');
              }

              if (data.status === 'ACTIVE') {
                beginServerFairRound(TOWER_GAME_ID, data.gameId);
                set(mapGameState(data, get().rows));
                await syncWallet();

                const currentRound = Math.max(0, Math.round(toNumber(data.currentRound)));
                if (currentRound === 0) {
                  const pickRes = await pickTowerTile({
                    gameId: data.gameId,
                    tileIndex: tileIdx,
                  });
                  const pickData = pickRes.data;
                  if (pickData) {
                    if (pickData.status === 'ACTIVE') {
                      await applyGameResponse(pickData);
                    } else {
                      await settleServerGame(pickData, pickData.status === 'LOST' ? 'loss' : 'win');
                    }
                  }
                }
              } else {
                await applyGameResponse(data);
              }
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to start Tower game.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          pickTile: async (rowIdx: number, tileIdx: number) => {
            const state = get();
            if (state.status !== 'playing' || state.isHydrating || state.isSubmitting) return;
            if (rowIdx !== state.currentRow) return;
            if (isDemoSession() && state.gameId == null) {
              pickDemoTile(rowIdx, tileIdx);
              return;
            }
            if (!state.gameId) {
              set({ error: 'No active Tower game.' });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await pickTowerTile({
                gameId: state.gameId,
                tileIndex: tileIdx,
              });
              const data = response.data;
              if (!data) {
                throw new Error('Unable to pick tile.');
              }

              if (data.status === 'ACTIVE') {
                await applyGameResponse(data);
                return;
              }

              await settleServerGame(data, data.status === 'LOST' ? 'loss' : 'win');
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to pick tile.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          cashOut: async () => {
            const state = get();
            if (state.status !== 'playing' || state.isHydrating || state.isSubmitting) return;
            if (state.currentRow === 0) return;
            if (isDemoSession() && state.gameId == null) {
              cashOutDemoGame();
              return;
            }
            if (!state.gameId) return;

            set({ isSubmitting: true, error: null });

            try {
              const response = await cashOutTowerGame({ gameId: state.gameId });
              const data = response.data;
              if (!data) {
                throw new Error('Unable to cash out Tower game.');
              }

              await settleServerGame(data, 'win');
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to cash out Tower game.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          clearError: () => set({ error: null }),

          resetSession: () => {
            clearFairRoundsFor(TOWER_GAME_ID);
            const difficulty = get().difficulty;
            set({
              status: 'idle',
              bet: 0,
              rows: [],
              currentRow: 0,
              detonatedAt: null,
              roundDifficulty: difficulty,
              gameId: null,
              totalRows: TOTAL_ROWS,
              currentMultiplier: 1,
              nextMultiplier: multiplierForRows(difficulty, 1),
              currentPayout: 0,
              profitAmount: 0,
              towerLayout: null,
              rounds: [],
              gameHash: null,
              clientSeed: null,
              nonce: null,
              completedAt: null,
              lastResult: null,
              isHydrating: false,
              isSubmitting: false,
              error: null,
            });
          },
        };
      },
      {
        name: STORAGE_KEY,
        version: 1,
        partialize: (s) => ({
          betInput: s.betInput,
          difficulty: s.difficulty,
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useTowerStore.getState();
  store.resetSession();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useTowerStore.setState({ history: [] });
    if (getPlatform().session.isAuthed()) {
      void store.hydrate();
    }
  }
}, TOWER_GAME_ID);
