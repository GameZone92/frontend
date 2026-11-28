import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  RpsMove,
  RpsOutcome,
  RpsResult,
  RpsRound,
  RpsStatus,
  RpsThrow,
} from '../types';
import {
  MAX_WINS,
  drawOpponentMove,
  multiplierFor,
  throwOutcome,
} from '../utils/rps';
import {
  cashOutRpsGame,
  fetchActiveRpsGame,
  fetchRpsHistory,
  placeRpsBet,
  playRpsThrow,
  type BackendRpsMove,
  type BackendRpsRoundResult,
  type BackendRpsThrow,
  type RpsGameRecord,
  type RpsGameResponseData,
} from '../api';
import {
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
  type FairRoundContext,
  type FairSeedInfo,
} from '../../core/fair';
import { RPS_GAME_ID, RPS_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;
const HISTORY_PAGE_SIZE = 10;
const STORAGE_KEY = 'winpeer-rps-ui';

/** Time the opponent's card takes to turn over before the throw settles. */
export const RPS_REVEAL_MS = 900;

/** Seeds and float source of the demo run in progress (every opponent hand is drawn from it). */
let roundFair: FairRoundContext | null = null;
let revealTimer: number | null = null;
/** Bumped on reset, so responses of a run that was reset are dropped. */
let runToken = 0;
let activePage0Promise: Promise<{ items: RpsRound[]; totalPages: number } | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

function clearRevealTimer() {
  if (revealTimer != null) {
    window.clearTimeout(revealTimer);
    revealTimer = null;
  }
}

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

function errorMessage(error: unknown, fallback: string): string {
  const data = (error as { response?: { data?: { message?: string; error?: string } } }).response?.data;
  return String(data?.error ?? data?.message ?? (error as { message?: string }).message ?? fallback);
}

const FROM_BACKEND_MOVE: Record<BackendRpsMove, RpsMove> = {
  ROCK: 'rock',
  PAPER: 'paper',
  SCISSOR: 'scissors',
};

const TO_BACKEND_MOVE: Record<RpsMove, BackendRpsMove> = {
  rock: 'ROCK',
  paper: 'PAPER',
  scissors: 'SCISSOR',
};

const FROM_BACKEND_RESULT: Record<BackendRpsRoundResult, RpsOutcome> = {
  WON: 'win',
  DRAW: 'draw',
  LOST: 'loss',
};

function mapThrows(rounds: BackendRpsThrow[] | null | undefined): RpsThrow[] {
  return [...(rounds ?? [])]
    .sort((a, b) => a.throwIndex - b.throwIndex)
    .map((t) => ({
      player: FROM_BACKEND_MOVE[t.playerMove],
      opponent: FROM_BACKEND_MOVE[t.houseMove],
      outcome: FROM_BACKEND_RESULT[t.result],
    }));
}

/** A settled backend game as a history row; null while it is still active. */
function mapRecord(row: RpsGameRecord): RpsRound | null {
  if (row.status === 'ACTIVE') return null;
  const isLoss = row.status === 'LOST';
  return {
    id: row.id,
    bet: round2(toNumber(row.bet_amount)),
    wins: Math.max(0, Math.round(toNumber(row.current_round))),
    multiplier: isLoss ? 0 : round2(toNumber(row.multiplier, 1)),
    outcome: isLoss ? 'loss' : 'win',
    payout: isLoss ? 0 : round2(toNumber(row.payout)),
    timestamp: parseTimestamp(row.ended_at ?? row.created_at),
    throws: mapThrows(row.rounds),
    serverSeed: row.server_seed ?? undefined,
    serverSeedHash: row.server_seed_hash,
    clientSeed: row.client_seed,
    nonce: Math.round(toNumber(row.nonce)),
    source: 'server',
  };
}

export interface RpsState {
  status: RpsStatus;
  betInput: number;
  /** Stake of the run in progress (or of the last one). */
  bet: number;
  wins: number;
  multiplier: number;
  /** Settled throws of the current (or last) run. */
  throws: RpsThrow[];
  /** The throw being revealed; `opponent` stays null until the server answers. */
  pending: { player: RpsMove; opponent: RpsMove | null } | null;
  lastResult: RpsResult | null;
  /** Backend runs (first page), signed in. */
  history: RpsRound[];
  /** Local runs, demo mode. */
  demoHistory: RpsRound[];

  /** Backend id of the run in progress; null when idle or in a demo run. */
  gameId: string | null;
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: RpsRound[]; totalPages: number } | null>;
  start: () => Promise<void>;
  play: (move: RpsMove) => Promise<void>;
  cashOut: () => Promise<void>;
  reset: () => void;
  clearError: () => void;
  clearDemoSession: () => void;
}

export const useRpsStore = create<RpsState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const idleState = {
          status: 'idle' as RpsStatus,
          bet: 0,
          wins: 0,
          multiplier: 1,
          throws: [] as RpsThrow[],
          pending: null,
          lastResult: null,
          gameId: null,
          error: null,
        };

        /** Ends the run on screen and files it in the history of its mode. */
        const finishRun = (round: RpsRound, seeds: FairSeedInfo | null) => {
          recordFairRound({
            gameId: RPS_GAME_ID,
            gameName: RPS_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: round.multiplier,
            payout: round.payout,
            outcome: round.outcome,
            timestamp: round.timestamp,
            result: { throws: round.throws },
            seeds,
          });
          clearFairRoundsFor(RPS_GAME_ID);

          const key = round.source === 'server' ? 'history' : 'demoHistory';
          set((s) => ({
            status: 'idle',
            gameId: null,
            bet: round.bet,
            throws: round.throws,
            wins: round.wins,
            multiplier: 1,
            pending: null,
            lastResult: {
              id: round.id,
              kind: round.outcome,
              amount: round.outcome === 'win' ? round.payout : round.bet,
              multiplier: round.multiplier,
              wins: round.wins,
            },
            [key]: [round, ...s[key]].slice(0, HISTORY_SIZE),
          }));
        };

        // ---- Server runs ----

        const applyActiveGame = (data: RpsGameResponseData) => {
          const { result } = data;
          set({
            status: 'playing',
            gameId: result.gameId,
            bet: round2(toNumber(result.betAmount)),
            wins: result.currentRound,
            multiplier: toNumber(result.multiplier, 1),
            throws: mapThrows(result.rounds),
            pending: null,
            lastResult: null,
            error: null,
          });
        };

        const settleServerGame = (data: RpsGameResponseData) => {
          syncUserBalance(data.wallet?.balance);
          const round = mapRecord(data.game);
          if (!round) return;
          finishRun(round, {
            serverSeedHash: data.fairness.serverSeedHash,
            serverSeed: data.game.server_seed ?? null,
            clientSeed: data.fairness.clientSeed,
            nonce: Math.round(toNumber(data.fairness.nonce)),
            source: 'server',
          });
        };

        const applyGameResponse = (data: RpsGameResponseData) => {
          if (data.result.status === 'ACTIVE') {
            beginServerFairRound(RPS_GAME_ID, data.result.gameId);
            applyActiveGame(data);
          } else {
            settleServerGame(data);
          }
        };

        // ---- Demo runs: resolved locally from the provably fair pair ----

        const startDemoRun = (): boolean => {
          const { betInput } = get();
          if (!getPlatform().wallet.deduct(betInput)) {
            set({ error: 'Insufficient balance' });
            return false;
          }
          roundFair = beginFairRound(RPS_GAME_ID);
          set({ ...idleState, status: 'playing', bet: betInput });
          return true;
        };

        const settleDemoRun = (throws: RpsThrow[], kind: 'win' | 'loss', wins: number) => {
          const s = get();
          const multiplier = kind === 'win' ? multiplierFor(wins) : 0;
          const payout = kind === 'win' ? round2(s.bet * multiplier) : 0;
          if (payout > 0) getPlatform().wallet.credit(payout);

          const seeds = roundFair?.seeds ?? null;
          roundFair = null;
          finishRun(
            {
              id: uid(),
              bet: s.bet,
              wins,
              multiplier,
              outcome: kind,
              payout,
              timestamp: Date.now(),
              throws,
              serverSeed: seeds?.serverSeed ?? undefined,
              serverSeedHash: seeds?.serverSeedHash,
              clientSeed: seeds?.clientSeed,
              nonce: seeds?.nonce,
              source: 'local',
            },
            seeds,
          );
        };

        const resolveDemoThrow = () => {
          revealTimer = null;
          const s = get();
          if (s.status !== 'revealing' || !s.pending?.opponent) return;

          const { player, opponent } = s.pending;
          const outcome = throwOutcome(player, opponent);
          const throws = [...s.throws, { player, opponent, outcome }];

          if (outcome === 'loss') {
            settleDemoRun(throws, 'loss', s.wins);
            return;
          }

          const wins = s.wins + (outcome === 'win' ? 1 : 0);
          if (wins >= MAX_WINS) {
            settleDemoRun(throws, 'win', wins);
            return;
          }
          set({
            status: 'playing',
            throws,
            wins,
            multiplier: multiplierFor(wins),
            pending: null,
          });
        };

        const playDemoThrow = (move: RpsMove) => {
          if (get().status === 'idle' && !startDemoRun()) return;
          if (get().status !== 'playing' || !roundFair) return;
          const opponent = drawOpponentMove(roundFair.random);
          set({ status: 'revealing', pending: { player: move, opponent } });
          revealTimer = window.setTimeout(resolveDemoThrow, RPS_REVEAL_MS);
        };

        const isDemoRun = () => isDemoSession() && get().gameId == null;

        return {
          ...idleState,
          betInput: 10,
          history: [],
          demoHistory: [],
          isHydrating: false,
          isSubmitting: false,

          setBetInput: (v) => {
            if (get().status !== 'idle' || get().isSubmitting) return;
            set({ betInput: Math.max(0, round2(v)) });
          },

          hydrate: async () => {
            if (get().isHydrating) return;

            if (isDemoSession() || !getPlatform().session.hasUser()) {
              // Keep a demo run that is still in progress.
              if (get().status !== 'idle' && get().gameId == null) return;
              clearFairRoundsFor(RPS_GAME_ID);
              set({ ...idleState, isHydrating: false, isSubmitting: false });
              return;
            }

            const token = runToken;
            set({ isHydrating: true, error: null });
            try {
              const active = (await fetchActiveRpsGame()).data;
              if (token !== runToken) return;
              clearFairRoundsFor(RPS_GAME_ID);
              if (active && active.result.status === 'ACTIVE') {
                applyGameResponse(active);
              } else if (get().status !== 'idle') {
                set(idleState);
              }
            } catch (error) {
              if (token === runToken) set({ error: errorMessage(error, 'Unable to load Rock Paper Scissors game.') });
            } finally {
              set({ isHydrating: false });
            }
          },

          fetchHistoryPage: async (pageIndex) => {
            if (isDemoSession() || !getPlatform().session.hasUser()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = (await fetchRpsHistory(pageIndex + 1, HISTORY_PAGE_SIZE)).data;
                const items = (response?.items ?? response?.data ?? [])
                  .map(mapRecord)
                  .filter((r): r is RpsRound => r !== null);
                const totalPages = Math.max(
                  1,
                  response?.pagination?.totalPages ??
                    Math.ceil((response?.total_count ?? items.length) / HISTORY_PAGE_SIZE),
                );
                if (pageIndex === 0) set({ history: items });
                return { items, totalPages };
              } catch (error) {
                console.error('Failed to fetch Rock Paper Scissors history:', error);
                return null;
              } finally {
                if (pageIndex === 0) activePage0Promise = null;
              }
            })();

            if (pageIndex === 0) activePage0Promise = promise;
            return promise;
          },

          start: async () => {
            const s = get();
            if (s.status !== 'idle' || s.isSubmitting || s.isHydrating || s.betInput <= 0) return;

            if (isDemoSession()) {
              startDemoRun();
              return;
            }

            const token = runToken;
            set({ isSubmitting: true, error: null });
            try {
              const data = (await placeRpsBet({ betAmount: s.betInput })).data;
              if (!data) throw new Error('Unable to start Rock Paper Scissors game.');
              if (token !== runToken) return;
              syncUserBalance(data.wallet?.balance);
              applyGameResponse(data);
            } catch (error) {
              if (token === runToken) set({ error: errorMessage(error, 'Unable to start Rock Paper Scissors game.') });
            } finally {
              set({ isSubmitting: false });
            }
          },

          // Picking a hand while idle places the bet first, like the original game.
          play: async (move) => {
            const s = get();
            if (s.status === 'revealing' || s.isSubmitting || s.isHydrating) return;

            if (isDemoRun()) {
              playDemoThrow(move);
              return;
            }

            if (s.status === 'idle') await get().start();
            const { status, gameId } = get();
            if (status !== 'playing' || !gameId) return;

            const token = runToken;
            // The player's card goes in at once; the opponent's stays face down until the server answers.
            set({ status: 'revealing', pending: { player: move, opponent: null }, isSubmitting: true, error: null });
            try {
              const data = (await playRpsThrow({ gameId, move: TO_BACKEND_MOVE[move] })).data;
              if (!data) throw new Error('Unable to play the throw.');
              if (token !== runToken) return;

              const last = mapThrows(data.result.rounds).at(-1);
              set({ pending: { player: move, opponent: last?.opponent ?? null } });
              revealTimer = window.setTimeout(() => {
                revealTimer = null;
                if (token === runToken) applyGameResponse(data);
              }, RPS_REVEAL_MS);
            } catch (error) {
              if (token === runToken) {
                set({
                  status: 'playing',
                  pending: null,
                  error: errorMessage(error, 'Unable to play the throw.'),
                });
              }
            } finally {
              set({ isSubmitting: false });
            }
          },

          cashOut: async () => {
            const s = get();
            if (s.status !== 'playing' || s.wins <= 0 || s.isSubmitting) return;

            if (isDemoRun()) {
              settleDemoRun(s.throws, 'win', s.wins);
              return;
            }
            if (!s.gameId) return;

            const token = runToken;
            set({ isSubmitting: true, error: null });
            try {
              const data = (await cashOutRpsGame({ gameId: s.gameId })).data;
              if (!data) throw new Error('Unable to cash out Rock Paper Scissors game.');
              if (token !== runToken) return;
              settleServerGame(data);
            } catch (error) {
              if (token === runToken) set({ error: errorMessage(error, 'Unable to cash out Rock Paper Scissors game.') });
            } finally {
              set({ isSubmitting: false });
            }
          },

          reset: () => {
            runToken += 1;
            clearRevealTimer();
            roundFair = null;
            clearFairRoundsFor(RPS_GAME_ID);
            set({ ...idleState, isHydrating: false, isSubmitting: false });
          },

          clearError: () => set({ error: null }),

          clearDemoSession: () => set({ demoHistory: [] }),
        };
      },
      {
        name: STORAGE_KEY,
        version: 1,
        partialize: (s) => ({
          betInput: s.betInput,
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useRpsStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useRpsStore.setState({ history: [] });
    if (getPlatform().session.isAuthed()) void store.hydrate();
  }
}, RPS_GAME_ID);
