import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { MinesResult, MinesRound, MinesStatus } from '../types';
import {
  BackendMinesStatus,
  cashOutMinesBet,
  createMinesBet,
  fetchActiveMinesGame,
  fetchMinesHistory,
  revealMinesTile,
  type MinesCashoutResponseData,
  type MinesActiveResponseData,
  type MinesHistoryRecord,
  type MinesRevealResponseData,
} from '../api';
import {
  GRID_SIZE,
  MAX_MINES,
  MIN_MINES,
  pickRandomUnrevealed,
  generateMines,
  computeMultiplier,
} from '../utils/mines';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { MINES_GAME_ID, MINES_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;

let activePage0Promise: Promise<{ items: MinesRound[]; totalPages: number } | null> | null = null;
let activeHydratePromise: Promise<void> | null = null;
let lastHydrateTimestamp = 0;
const HYDRATE_COOLDOWN_MS = 3000;

/** Seeds of the local (demo) round in progress, for the snapshot recorded when it settles. */
let demoFairSeeds: FairSeedInfo | null = null;

/** Seeds of the server round in progress (the API returns the hash, client seed and nonce, and revealed serverSeed when settled). */
function serverSeeds(s: { clientSeed: string | null; gameHash: string | null; nonce: number | null; serverSeed?: string | null }): FairSeedInfo | null {
  if (!s.clientSeed || !s.gameHash) return null;
  return { clientSeed: s.clientSeed, serverSeedHash: s.gameHash, serverSeed: s.serverSeed ?? null, nonce: s.nonce ?? 0, source: 'server' };
}
const AUTO_PICK_STEP_MS = 220;
const STORAGE_KEY = 'winpeer-mines-ui';

const round2 = (n: number) => Math.round(n * 100) / 100;
const clampMines = (n: number) => Math.max(MIN_MINES, Math.min(MAX_MINES, Math.round(n)));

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

function isCompletedStatus(status: BackendMinesStatus): status is 'CASHED_OUT' | 'EXPLODED' {
  return status === 'CASHED_OUT' || status === 'EXPLODED';
}

function mapHistoryRecord(row: MinesHistoryRecord): MinesRound | null {
  if (!isCompletedStatus(row.status)) return null;

  const bet = round2(toNumber(row.bet_amount));
  const mineCount = Math.round(toNumber(row.mine_count));
  const payout = row.status === 'CASHED_OUT' ? round2(toNumber(row.payout)) : 0;
  const multiplier = row.status === 'CASHED_OUT' ? round2(toNumber(row.multiplier, 1)) : 0;
  const picks = row.revealed_tiles?.length ?? 0;
  const timestamp = parseTimestamp(row.ended_at ?? row.created_at);

  return {
    id: row.id,
    bet,
    mineCount,
    picks,
    outcome: row.status === 'CASHED_OUT' ? 'win' : 'loss',
    multiplier,
    payout,
    timestamp,
    mines: row.mine_positions ?? undefined,
    revealed: row.revealed_tiles ?? undefined,
    fairSeeds: row.client_seed
      ? {
        clientSeed: row.client_seed,
        serverSeedHash: row.server_seed_hash,
        serverSeed: row.server_seed ?? null,
        nonce: Math.round(toNumber(row.nonce)),
      }
      : undefined,
  };
}

function mapHistory(rows: MinesHistoryRecord[]): MinesRound[] {
  return rows
    .map(mapHistoryRecord)
    .filter((row): row is MinesRound => row !== null)
    .slice(0, HISTORY_SIZE);
}

function mapActiveGame(data: MinesActiveResponseData) {
  const revealed = [...(data.revealedTiles ?? [])].sort((a, b) => a - b);
  const bet = round2(toNumber(data.betAmount));
  const mineCount = clampMines(toNumber(data.minesCount, 5));
  const currentMultiplier = round2(toNumber(data.multiplier, 1));
  const nextMultiplier = round2(toNumber(data.nextMultiplier, 1));
  const currentPayout = round2(toNumber(data.currentPayout, bet));

  return {
    status: 'playing' as MinesStatus,
    activeGameId: data.gameId,
    bet,
    mineCount,
    revealed,
    mines: [],
    detonatedAt: null,
    currentMultiplier,
    nextMultiplier,
    currentPayout,
    clientSeed: data.clientSeed,
    gameHash: data.gameHash,
    nonce: Math.round(toNumber(data.nonce)),
    lastResult: null,
    showResultModal: false,
    error: null,
  };
}

export interface MinesState {
  betInput: number;
  mineCount: number;
  autoPickCount: number;

  status: MinesStatus;
  bet: number;
  mines: number[];
  revealed: number[];
  detonatedAt: number | null;
  activeGameId: string | null;

  currentMultiplier: number;
  nextMultiplier: number;
  currentPayout: number;
  clientSeed: string | null;
  gameHash: string | null;
  nonce: number | null;

  autoPicking: boolean;
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  lastResult: MinesResult | null;
  showResultModal: boolean;

  history: MinesRound[];
  demoHistory: MinesRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;

  setBetInput: (v: number) => void;
  setMineCount: (n: number) => void;
  setAutoPickCount: (n: number) => void;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: MinesRound[]; totalPages: number } | null>;
  hydrate: () => Promise<void>;
  startGame: () => Promise<void>;
  revealTile: (idx: number) => Promise<void>;
  cashOut: () => Promise<void>;
  autoPickReveal: () => Promise<void>;
  dismissResult: () => void;
  clearError: () => void;
  clearDemoSession: () => void;
  resetSession: () => void;
}

export const useMinesStore = create<MinesState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const syncWallet = async () => {
          if (isDemoSession()) return;
          await getPlatform().session.refreshUser();
        };

        const finishCashOut = async (managedBusy = true) => {
          const state = get();
          if (state.status !== 'playing' || !state.activeGameId) return false;

          if (managedBusy) {
            set({ isSubmitting: true, error: null });
          }

          try {
            const response = await cashOutMinesBet({
              gameId: state.activeGameId,
            });
            const payload = response.data as MinesCashoutResponseData | undefined;
            if (!payload) {
              throw new Error('Cash-out failed.');
            }

            const payout = round2(toNumber(payload.payout, state.currentPayout));
            const multiplier = round2(toNumber(payload.multiplier, state.currentMultiplier));
            const minePositions = payload.minePositions ?? [];
            const revealed = state.revealed;

            recordFairRound({
              gameId: MINES_GAME_ID,
              gameName: MINES_GAME_NAME,
              id: state.activeGameId,
              bet: state.bet,
              multiplier,
              payout,
              outcome: 'win',
              result: { mineCount: state.mineCount, mines: minePositions, revealed, detonatedAt: null },
              seeds: serverSeeds({
                clientSeed: payload.clientSeed ?? state.clientSeed,
                gameHash: payload.gameHash ?? state.gameHash,
                nonce: payload.nonce != null ? Math.round(toNumber(payload.nonce)) : state.nonce,
                serverSeed: payload.serverSeed ?? null,
              }),
            });

            set({
              status: 'won',
              mines: minePositions,
              revealed,
              activeGameId: null,
              currentMultiplier: multiplier,
              nextMultiplier: 1,
              currentPayout: payout,
              lastResult: {
                kind: 'win',
                amount: payout,
                multiplier,
                picks: revealed.length,
                mines: minePositions.length,
                roundId: state.activeGameId ?? undefined,
              },
              showResultModal: true,
            });

            await syncWallet();
            return true;
          } catch (error: unknown) {
            const message =
              (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
              (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
              (error as { message?: string }).message ??
              'Unable to cash out.';
            set({ error: String(message) });
            return false;
          } finally {
            if (managedBusy) {
              set({ isSubmitting: false });
            }
          }
        };

        const hydrate = async () => {
          if (get().isHydrating) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            set({
              status: 'idle',
              bet: 0,
              mines: [],
              revealed: [],
              detonatedAt: null,
              activeGameId: null,
              currentMultiplier: 1,
              nextMultiplier: 1,
              currentPayout: 0,
              clientSeed: null,
              gameHash: null,
              nonce: null,
              autoPicking: false,
              isHydrating: false,
              isSubmitting: false,
              error: null,
              lastResult: null,
              showResultModal: false,
            });
            return;
          }

          const user = getPlatform().session.hasUser();
          if (!user) {
            set({
              status: 'idle',
              bet: 0,
              mines: [],
              revealed: [],
              detonatedAt: null,
              activeGameId: null,
              currentMultiplier: 1,
              nextMultiplier: 1,
              currentPayout: 0,
              clientSeed: null,
              gameHash: null,
              nonce: null,
              autoPicking: false,
              isHydrating: false,
              isSubmitting: false,
              error: null,
              lastResult: null,
              showResultModal: false,
              history: [],
              historyCount: 0,
              historyWinCount: 0,
              historyWinsPercentage: 0,
              historyBestScore: "0.00",
            });
            return;
          }

          if (activeHydratePromise) {
            return activeHydratePromise;
          }

          if (Date.now() - lastHydrateTimestamp < HYDRATE_COOLDOWN_MS) {
            return;
          }

          activeHydratePromise = (async () => {
            set({ isHydrating: true, error: null });

            try {
              const activeResponse = await fetchActiveMinesGame();
              lastHydrateTimestamp = Date.now();
              const active = activeResponse.data;
              clearFairRoundsFor(MINES_GAME_ID);
              if (active) {
                beginServerFairRound(MINES_GAME_ID, active.gameId);
                set({
                  ...mapActiveGame(active),
                });
              } else {
                set({
                  status: 'idle',
                  bet: 0,
                  mines: [],
                  revealed: [],
                  detonatedAt: null,
                  activeGameId: null,
                  currentMultiplier: 1,
                  nextMultiplier: 1,
                  currentPayout: 0,
                  clientSeed: null,
                  gameHash: null,
                  nonce: null,
                  autoPicking: false,
                  lastResult: null,
                  showResultModal: false,
                });
              }
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to load Mines game.';
              set({ error: String(message) });
            } finally {
              set({ isHydrating: false });
              activeHydratePromise = null;
            }
          })();

          return activeHydratePromise;
        };

        return {
          betInput: 10,
          mineCount: 5,
          autoPickCount: 3,

          status: 'idle',
          bet: 0,
          mines: [],
          revealed: [],
          detonatedAt: null,
          activeGameId: null,

          currentMultiplier: 1,
          nextMultiplier: 1,
          currentPayout: 0,
          clientSeed: null,
          gameHash: null,
          nonce: null,

          autoPicking: false,
          isHydrating: false,
          isSubmitting: false,
          error: null,

          lastResult: null,
          showResultModal: false,

          history: [],
          demoHistory: [],
          historyCount: 0,
          historyWinCount: 0,
          historyWinsPercentage: 0,
          historyBestScore: "0.00",

          clearDemoSession: () => set({ demoHistory: [] }),

          setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

          setMineCount: (n) => {
            const state = get();
            if (state.status === 'playing' || state.isSubmitting) return;
            const mc = clampMines(n);
            set((s) => ({
              mineCount: mc,
              autoPickCount: Math.max(1, Math.min(GRID_SIZE - mc, Math.round(s.autoPickCount))),
            }));
          },

          setAutoPickCount: (n) =>
            set((s) => ({
              autoPickCount: Math.max(1, Math.min(GRID_SIZE - s.mineCount, Math.round(n))),
            })),

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await fetchMinesHistory({ page: pageIndex + 1, limit: 10 });
                const rows = response.data ?? [];
                const items = mapHistory(rows);
                const totalPages = Math.max(1, Math.ceil((response.total_count ?? 0) / 10));

                set({
                  historyCount: response.total_count ?? 0,
                  historyWinCount: response.wins_count ?? 0,
                  historyWinsPercentage: response.win_percentage ?? 0,
                  historyBestScore: response.best_score ?? "0.00",
                  ...(pageIndex === 0 ? { history: items } : {}),
                });

                return { items, totalPages };
              } catch (error) {
                console.error("Failed to fetch Mines history:", error);
                return null;
              } finally {
                if (pageIndex === 0) {
                  activePage0Promise = null;
                }
              }
            })();

            if (pageIndex === 0) activePage0Promise = promise;
            return promise;
          },

          hydrate,

          startGame: async () => {
            const state = get();
            if (state.status === 'playing' || state.isHydrating || state.isSubmitting) return;
            if (state.betInput <= 0) return;

            const isDemo = isDemoSession();
            if (isDemo) {
              const ok = getPlatform().wallet.deduct(state.betInput);
              if (!ok) {
                set({ error: 'Insufficient balance' });
                return;
              }
              const fair = beginFairRound(MINES_GAME_ID);
              demoFairSeeds = fair.seeds;
              const generated = generateMines(state.mineCount, fair.random);
              const firstNext = round2(computeMultiplier(1, state.mineCount));
              set({
                status: 'playing',
                bet: state.betInput,
                mineCount: state.mineCount,
                mines: generated,
                revealed: [],
                detonatedAt: null,
                activeGameId: 'demo-game',
                currentMultiplier: 1,
                nextMultiplier: firstNext,
                currentPayout: state.betInput,
                clientSeed: 'demo',
                gameHash: 'demo',
                nonce: 1,
                lastResult: null,
                showResultModal: false,
                error: null,
              });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await createMinesBet({
                betAmount: state.betInput,
                minesCount: state.mineCount,
              });
              const data = response.data;
              if (!data) {
                throw new Error('Unable to start Mines game.');
              }

              const bet = round2(toNumber(data.betAmount, state.betInput));
              // The game is open on the server until it explodes or is cashed out.
              beginServerFairRound(MINES_GAME_ID, data.gameId);
              const minesCount = clampMines(toNumber(data.minesCount, state.mineCount));

              set({
                status: 'playing',
                bet,
                mineCount: minesCount,
                mines: [],
                revealed: [],
                detonatedAt: null,
                activeGameId: data.gameId,
                currentMultiplier: 1,
                nextMultiplier: round2(toNumber(data.nextMultiplier, 1)),
                currentPayout: bet,
                clientSeed: data.clientSeed,
                gameHash: data.gameHash,
                nonce: Math.round(toNumber(data.nonce)),
                lastResult: null,
                showResultModal: false,
                error: null,
              });

              await syncWallet();
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to start Mines game.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          revealTile: async (idx: number) => {
            const state = get();
            if (state.status !== 'playing' || state.isHydrating || state.isSubmitting) return;
            if (idx < 0 || idx >= GRID_SIZE) return;
            if (state.revealed.includes(idx)) return;

            const isDemo = isDemoSession();
            if (isDemo) {
              const isMine = state.mines.includes(idx);

              if (isMine) {
                const round: MinesRound = {
                  id: Math.random().toString(36).substring(2, 9),
                  bet: state.bet,
                  mineCount: state.mineCount,
                  picks: state.revealed.length,
                  outcome: 'loss',
                  multiplier: 0,
                  payout: 0,
                  timestamp: Date.now(),
                  mines: state.mines,
                  revealed: state.revealed,
                  detonatedAt: idx,
                  fairSeeds: demoFairSeeds
                    ? {
                      clientSeed: demoFairSeeds.clientSeed,
                      serverSeedHash: demoFairSeeds.serverSeedHash,
                      serverSeed: demoFairSeeds.serverSeed,
                      nonce: demoFairSeeds.nonce,
                    }
                    : undefined,
                };
                recordFairRound({
                  gameId: MINES_GAME_ID,
                  gameName: MINES_GAME_NAME,
                  id: round.id,
                  bet: round.bet,
                  multiplier: 0,
                  payout: 0,
                  outcome: 'loss',
                  timestamp: round.timestamp,
                  result: { mineCount: state.mineCount, mines: state.mines, revealed: state.revealed, detonatedAt: idx },
                  seeds: demoFairSeeds,
                });
                set((cur) => ({
                  status: 'lost',
                  revealed: state.revealed,
                  mines: state.mines,
                  detonatedAt: idx,
                  activeGameId: null,
                  currentMultiplier: 0,
                  nextMultiplier: 1,
                  currentPayout: 0,
                  lastResult: {
                    kind: 'loss',
                    amount: state.bet,
                    multiplier: 0,
                    picks: state.revealed.length,
                    mines: state.mines.length,
                  },
                  showResultModal: true,
                  demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
                  historyCount: cur.historyCount + 1,
                  historyWinsPercentage: round2(((cur.historyWinCount) / (cur.historyCount + 1)) * 100),
                }));
                return;
              }

              const newRevealed = [...state.revealed, idx];
              const safeRemaining = GRID_SIZE - state.mineCount - newRevealed.length;

              const currentMultiplier = round2(computeMultiplier(newRevealed.length, state.mineCount));
              const nextMultiplier = round2(computeMultiplier(newRevealed.length + 1, state.mineCount));
              const currentPayout = round2(state.bet * currentMultiplier);

              set({
                revealed: newRevealed,
                currentMultiplier,
                nextMultiplier,
                currentPayout,
              });

              if (safeRemaining <= 0) {
                const payout = round2(state.bet * currentMultiplier);
                getPlatform().wallet.credit(payout);

                const round: MinesRound = {
                  id: Math.random().toString(36).substring(2, 9),
                  bet: state.bet,
                  mineCount: state.mineCount,
                  picks: newRevealed.length,
                  outcome: 'win',
                  multiplier: currentMultiplier,
                  payout,
                  timestamp: Date.now(),
                  mines: state.mines,
                  revealed: newRevealed,
                  detonatedAt: null,
                  fairSeeds: demoFairSeeds
                    ? {
                      clientSeed: demoFairSeeds.clientSeed,
                      serverSeedHash: demoFairSeeds.serverSeedHash,
                      serverSeed: demoFairSeeds.serverSeed,
                      nonce: demoFairSeeds.nonce,
                    }
                    : undefined,
                };
                recordFairRound({
                  gameId: MINES_GAME_ID,
                  gameName: MINES_GAME_NAME,
                  id: round.id,
                  bet: round.bet,
                  multiplier: currentMultiplier,
                  payout,
                  outcome: 'win',
                  timestamp: round.timestamp,
                  result: { mineCount: state.mineCount, mines: state.mines, revealed: newRevealed, detonatedAt: null },
                  seeds: demoFairSeeds,
                });

                set((cur) => ({
                  status: 'won',
                  mines: state.mines,
                  activeGameId: null,
                  lastResult: {
                    kind: 'win',
                    amount: payout,
                    multiplier: currentMultiplier,
                    picks: newRevealed.length,
                    mines: state.mineCount,
                  },
                  showResultModal: true,
                  demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
                  historyCount: cur.historyCount + 1,
                  historyWinCount: cur.historyWinCount + 1,
                  historyWinsPercentage: round2(((cur.historyWinCount + 1) / (cur.historyCount + 1)) * 100),
                  historyBestScore: round2(Math.max(Number(cur.historyBestScore), currentMultiplier)).toFixed(2),
                }));
              }
              return;
            }

            if (!state.activeGameId) {
              set({ error: 'No active Mines game.' });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await revealMinesTile({
                gameId: state.activeGameId,
                tileIndex: idx,
              });
              const data = response.data as MinesRevealResponseData | undefined;
              if (!data) {
                throw new Error('Unable to reveal tile.');
              }

              const safeRevealed = [...(data.revealedTiles ?? [])].filter((tile) => tile !== idx);

              if (data.status === 'EXPLODED') {
                const minePositions = data.minePositions ?? [];
                const safePicks = safeRevealed.filter(
                  (tile) => !minePositions.includes(tile),
                );

                recordFairRound({
                  gameId: MINES_GAME_ID,
                  gameName: MINES_GAME_NAME,
                  id: state.activeGameId,
                  bet: state.bet,
                  multiplier: 0,
                  payout: 0,
                  outcome: 'loss',
                  result: { mineCount: state.mineCount, mines: minePositions, revealed: safePicks, detonatedAt: idx },
                  seeds: serverSeeds({
                    clientSeed: data.clientSeed ?? state.clientSeed,
                    gameHash: data.gameHash ?? state.gameHash,
                    nonce: data.nonce != null ? Math.round(toNumber(data.nonce)) : state.nonce,
                    serverSeed: data.serverSeed ?? null,
                  }),
                });

                set({
                  status: 'lost',
                  revealed: safePicks,
                  mines: minePositions,
                  detonatedAt: idx,
                  activeGameId: null,
                  currentMultiplier: 0,
                  nextMultiplier: 1,
                  currentPayout: 0,
                  lastResult: {
                    kind: 'loss',
                    amount: state.bet,
                    multiplier: 0,
                    picks: safePicks.length,
                    mines: minePositions.length,
                    roundId: state.activeGameId ?? undefined,
                  },
                  showResultModal: true,
                });

                await syncWallet();
                return;
              }

              const currentMultiplier = round2(toNumber(data.multiplier, state.currentMultiplier));
              const nextMultiplier = round2(toNumber(data.nextMultiplier, state.nextMultiplier));
              const currentPayout = round2(toNumber(data.currentPayout, state.currentPayout));
              const revealed = [...(data.revealedTiles ?? state.revealed)].sort((a, b) => a - b);
              const safeRemaining = GRID_SIZE - state.mineCount - revealed.length;

              if (data.status === 'CASHED_OUT') {
                const minePositions = data.minePositions ?? [];
                recordFairRound({
                  gameId: MINES_GAME_ID,
                  gameName: MINES_GAME_NAME,
                  id: state.activeGameId,
                  bet: state.bet,
                  multiplier: currentMultiplier,
                  payout: currentPayout,
                  outcome: 'win',
                  result: { mineCount: state.mineCount, mines: minePositions, revealed, detonatedAt: null },
                  seeds: serverSeeds({
                    clientSeed: data.clientSeed ?? state.clientSeed,
                    gameHash: data.gameHash ?? state.gameHash,
                    nonce: data.nonce != null ? Math.round(toNumber(data.nonce)) : state.nonce,
                    serverSeed: data.serverSeed ?? null,
                  }),
                });

                set({
                  status: 'won',
                  mines: minePositions,
                  revealed,
                  activeGameId: null,
                  currentMultiplier,
                  nextMultiplier: 1,
                  currentPayout,
                  lastResult: {
                    kind: 'win',
                    amount: currentPayout,
                    multiplier: currentMultiplier,
                    picks: revealed.length,
                    mines: minePositions.length,
                    roundId: state.activeGameId ?? undefined,
                  },
                  showResultModal: true,
                });

                await syncWallet();
                return;
              }

              set({
                revealed,
                currentMultiplier,
                nextMultiplier,
                currentPayout,
                error: null,
              });

              if (safeRemaining <= 0) {
                await finishCashOut(false);
              }
            } catch (error: unknown) {
              const message =
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.error ??
                (error as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
                (error as { message?: string }).message ??
                'Unable to reveal tile.';
              set({ error: String(message) });
            } finally {
              set({ isSubmitting: false });
            }
          },

          cashOut: async () => {
            const state = get();
            if (state.status !== 'playing' || state.isHydrating || state.isSubmitting) return;
            if (!state.activeGameId || state.revealed.length === 0) return;

            const isDemo = isDemoSession();
            if (isDemo) {
              const multiplier = round2(computeMultiplier(state.revealed.length, state.mineCount));
              const payout = round2(state.bet * multiplier);
              getPlatform().wallet.credit(payout);

              const round: MinesRound = {
                id: Math.random().toString(36).substring(2, 9),
                bet: state.bet,
                mineCount: state.mineCount,
                picks: state.revealed.length,
                outcome: 'win',
                multiplier,
                payout,
                timestamp: Date.now(),
                mines: state.mines,
                revealed: state.revealed,
                detonatedAt: null,
                fairSeeds: demoFairSeeds
                  ? {
                    clientSeed: demoFairSeeds.clientSeed,
                    serverSeedHash: demoFairSeeds.serverSeedHash,
                    serverSeed: demoFairSeeds.serverSeed,
                    nonce: demoFairSeeds.nonce,
                  }
                  : undefined,
              };
              recordFairRound({
                gameId: MINES_GAME_ID,
                gameName: MINES_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier,
                payout,
                outcome: 'win',
                timestamp: round.timestamp,
                result: { mineCount: state.mineCount, mines: state.mines, revealed: state.revealed, detonatedAt: null },
                seeds: demoFairSeeds,
              });

              set((cur) => ({
                status: 'won',
                mines: state.mines,
                activeGameId: null,
                currentMultiplier: multiplier,
                nextMultiplier: 1,
                currentPayout: payout,
                lastResult: {
                  kind: 'win',
                  amount: payout,
                  multiplier,
                  picks: state.revealed.length,
                  mines: state.mineCount,
                },
                showResultModal: true,
                demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
                historyCount: cur.historyCount + 1,
                historyWinCount: cur.historyWinCount + 1,
                historyWinsPercentage: round2(((cur.historyWinCount + 1) / (cur.historyCount + 1)) * 100),
                historyBestScore: round2(Math.max(Number(cur.historyBestScore), multiplier)).toFixed(2),
              }));
              return;
            }

            try {
              await finishCashOut(true);
            } finally {
              set({ isSubmitting: false });
            }
          },

          autoPickReveal: async () => {
            const state = get();
            if (state.status !== 'playing' || state.autoPicking || state.isSubmitting) return;

            set({ autoPicking: true, error: null });

            try {
              let remaining = state.autoPickCount;
              while (remaining > 0) {
                const cur = get();
                if (cur.status !== 'playing' || cur.isSubmitting || cur.activeGameId == null) {
                  break;
                }

                const pick = pickRandomUnrevealed(cur.revealed);
                if (pick == null) break;

                await cur.revealTile(pick);
                remaining -= 1;

                if (get().status !== 'playing') break;
                if (remaining > 0) {
                  await new Promise((resolve) =>
                    window.setTimeout(resolve, AUTO_PICK_STEP_MS),
                  );
                }
              }
            } finally {
              set({ autoPicking: false });
            }
          },

          dismissResult: () => {
            set({
              status: 'idle',
              bet: 0,
              mines: [],
              revealed: [],
              detonatedAt: null,
              activeGameId: null,
              currentMultiplier: 1,
              nextMultiplier: 1,
              currentPayout: 0,
              clientSeed: null,
              gameHash: null,
              nonce: null,
              autoPicking: false,
              isHydrating: false,
              isSubmitting: false,
              lastResult: null,
              showResultModal: false,
            });
          },

          clearError: () => set({ error: null }),

          resetSession: () => {
            set({
              status: 'idle',
              bet: 0,
              mines: [],
              revealed: [],
              detonatedAt: null,
              activeGameId: null,
              currentMultiplier: 1,
              nextMultiplier: 1,
              currentPayout: 0,
              clientSeed: null,
              gameHash: null,
              nonce: null,
              autoPicking: false,
              isHydrating: false,
              isSubmitting: false,
              error: null,
              lastResult: null,
              showResultModal: false,
              history: [],
            });
          },
        };
      },
      {
        name: STORAGE_KEY,
        version: 2,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          betInput: s.betInput,
          mineCount: s.mineCount,
          autoPickCount: s.autoPickCount,
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useMinesStore.getState();
  store.resetSession();
  if (enabled) {
    store.clearDemoSession();
  }
  useMinesStore.setState({ history: [] });
  if (!enabled && getPlatform().session.hasUser()) {
    void store.hydrate();
  }
}, MINES_GAME_ID);
