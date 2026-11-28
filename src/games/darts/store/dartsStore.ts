import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DartsResult, DartsRisk, DartsRound, DartsStatus, DartsThrow } from '../types';
import { RISK_TO_SERVER, ringOfZone, riskFromServer, throwDart } from '../utils/darts';
import {
  adjustUserBalance,
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  abandonFairRound,
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
  type FairRoundContext,
} from '../../core/fair';
import { DARTS_GAME_ID, DARTS_GAME_NAME, dartsResultOf } from '../fair';

const HISTORY_SIZE = 50;
/** Aim (400ms), a beat in the air, then the hit; the round settles on the hit. */
export const THROW_MS = 480;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The seeded round, or null when no local seed pair is available (plain random then). */
function startFairRound(): FairRoundContext | null {
  try {
    return beginFairRound(DARTS_GAME_ID);
  } catch {
    // beginFairRound marks the round active before it can fail; release it.
    abandonFairRound(DARTS_GAME_ID);
    return null;
  }
}

/** Maps a server dart game (history row or /play response game) to a round. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapGameToDartsRound(game: any): DartsRound {
  const bet = Number(game.bet_amount ?? 0);
  const payout = Number(game.payout ?? 0);
  const multiplier = Number(game.win_multiplier ?? 0);
  return {
    id: String(game.id ?? ''),
    gameId: DARTS_GAME_ID,
    gameName: DARTS_GAME_NAME,
    bet,
    multiplier,
    payout,
    outcome: multiplier >= 1 ? 'win' : 'loss',
    timestamp: new Date(game.ended_at || game.created_at || Date.now()).getTime(),
    risk: riskFromServer(game.difficulty),
    ring: ringOfZone(String(game.zone)) ?? 0,
    x: Number(game.dart_position?.x ?? 0),
    y: Number(game.dart_position?.y ?? 0),
    serverSeed: game.server_seed ?? undefined,
    serverSeedHash: game.server_seed_hash,
    clientSeed: game.client_seed,
    nonce: game.nonce !== undefined ? Number(game.nonce) : undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const errorMessage = (err: any, fallback: string): string =>
  err?.response?.data?.message || err?.message || fallback;

export interface DartsState {
  betInput: number;
  risk: DartsRisk;
  status: DartsStatus;
  /** The dart in flight, or the last one thrown. */
  current: DartsThrow | null;
  lastResult: DartsResult | null;
  /** Server rounds of the signed-in user. */
  history: DartsRound[];
  /** Local rounds of the demo session. */
  demoHistory: DartsRound[];
  /** A server request (bet / throw) is in flight. */
  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setRisk: (risk: DartsRisk) => void;
  throwDart: () => void;
  fetchHistory: () => Promise<void>;
  /** Settles a dart game left open on the server (a failed /play, a closed tab). */
  resumeActive: () => Promise<void>;
  clearDemoSession: () => void;
  reset: () => void;
}

type SetState = (partial: Partial<DartsState> | ((s: DartsState) => Partial<DartsState>)) => void;
type GetState = () => DartsState;

export const useDartsStore = create<DartsState>()(
  persist(
    (set, get) => ({
      betInput: 10,
      risk: 'medium',
      status: 'idle',
      current: null,
      lastResult: null,
      history: [],
      demoHistory: [],
      isRequesting: false,
      error: null,

      clearDemoSession: () => set({ demoHistory: [] }),

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      // The last dart belongs to its own board: drop it, or coming back to that
      // board would mount it again and replay its landing like a fresh throw.
      setRisk: (risk) => {
        if (get().status === 'throwing' || get().isRequesting || get().risk === risk) return;
        set({ risk, current: null });
      },

      throwDart: () => {
        const { status, isRequesting, betInput, risk } = get();
        if (status !== 'idle' || isRequesting) return;
        const platform = getPlatform();

        if (!platform.session.isAuthed() && !isDemoSession()) {
          set({ error: 'Sign in or enable demo play to place a bet.' });
          return;
        }
        if (betInput <= 0) {
          set({ error: 'Enter a bet amount greater than zero.' });
          return;
        }

        if (!isDemoSession()) {
          void playOnServer(set, get);
          return;
        }

        if (!platform.wallet.deduct(betInput)) {
          set({ error: 'Insufficient balance' });
          return;
        }

        const fair = startFairRound();
        const landed = throwDart(risk, fair?.random);
        const current: DartsThrow = { id: uid(), risk, ...landed };
        set({ status: 'throwing', current, lastResult: null, error: null });

        window.setTimeout(() => {
          if (get().status !== 'throwing' || get().current?.id !== current.id) return;

          const payout = round2(betInput * current.multiplier);
          if (payout > 0) platform.wallet.credit(payout);
          const isWin = current.multiplier >= 1;

          const round: DartsRound = {
            id: current.id,
            gameId: DARTS_GAME_ID,
            gameName: DARTS_GAME_NAME,
            bet: betInput,
            multiplier: current.multiplier,
            payout,
            outcome: isWin ? 'win' : 'loss',
            timestamp: Date.now(),
            risk,
            ring: current.ring,
            x: current.x,
            y: current.y,
          };

          if (fair) {
            recordFairRound({
              gameId: DARTS_GAME_ID,
              gameName: DARTS_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: dartsResultOf(round),
              seeds: fair.seeds,
            });
            clearFairRoundsFor(DARTS_GAME_ID);
          }

          set((prev) => ({
            status: 'idle',
            lastResult: {
              kind: isWin ? 'win' : 'loss',
              amount: isWin ? payout : round2(betInput - payout),
              multiplier: current.multiplier,
              ring: current.ring,
              roundId: round.id,
            },
            demoHistory: [round, ...prev.demoHistory].slice(0, HISTORY_SIZE),
          }));
        }, THROW_MS);
      },

      fetchHistory: async () => {
        if (isDemoSession() || !getPlatform().session.hasUser()) return;
        try {
          const response = await getPlatform().api.get('/dart/history?limit=50');
          const body = response.data;
          if (body?.success && body.data) {
            const items = Array.isArray(body.data.items)
              ? body.data.items
              : Array.isArray(body.data)
                ? body.data
                : [];
            set({ history: items.map(mapGameToDartsRound) });
          }
        } catch (error) {
          console.error('Failed to fetch darts history:', error);
        }
      },

      resumeActive: async () => {
        if (isDemoSession() || !getPlatform().session.hasUser()) return;
        if (get().status !== 'idle' || get().isRequesting) return;
        try {
          const response = await getPlatform().api.get('/dart/active');
          if (!response.data?.data) return;
          await settleOnServer(set, get, null);
        } catch (error) {
          console.error('Failed to resume darts game:', error);
        }
      },

      reset: () => set({ status: 'idle', isRequesting: false, current: null, lastResult: null, error: null }),
    }),
    {
      name: 'winpeer-darts',
      version: 3,
      // v1 boards had five rings, so its rounds' ring indices no longer match: start the history over.
      // v2 kept local rounds in `history`; they now live in `demoHistory` (`history` holds server rounds).
      migrate: (persisted, version) => {
        const state = persisted as Partial<DartsState> & { history?: DartsRound[] };
        if (version < 2) {
          return { betInput: state.betInput, risk: state.risk, demoHistory: [] } as unknown as DartsState;
        }
        if (version < 3) {
          return {
            betInput: state.betInput,
            risk: state.risk,
            demoHistory: state.history ?? [],
          } as unknown as DartsState;
        }
        return state as DartsState;
      },
      partialize: (s) => ({
        betInput: s.betInput,
        risk: s.risk,
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
      }),
    },
  ),
);

/** Debits the bet (POST /dart/bet), then throws the dart (POST /dart/play) and animates it. */
async function playOnServer(set: SetState, get: GetState) {
  const { betInput, risk } = get();
  const platform = getPlatform();

  // Optimistic debit, like the other server games; synced from the server's balance after the throw.
  if (!platform.wallet.deduct(betInput)) {
    set({ error: 'Insufficient balance' });
    return;
  }
  set({ isRequesting: true, error: null });

  let gameId: string;
  try {
    const response = await platform.api.post('/dart/bet', {
      betAmount: betInput,
      difficulty: RISK_TO_SERVER[risk],
    });
    if (!response.data?.success) throw new Error(response.data?.message || 'Bet failed.');
    gameId = String(response.data.data.game.id);
  } catch (err) {
    // No bet was placed: restore the optimistic deduction.
    adjustUserBalance(betInput);
    // A previous game was left open (409): settle it; the player can bet again afterwards.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((err as any)?.response?.status === 409) {
      await settleOnServer(set, get, null);
      return;
    }
    set({ isRequesting: false, error: errorMessage(err, 'An error occurred placing bet.') });
    return;
  }

  await settleOnServer(set, get, gameId);
}

/**
 * POST /dart/play: the server throws the dart and pays out; `gameId` null settles the user's open game.
 * A failed /play leaves the game open on the server (the bet stays debited) until `resumeActive` settles it.
 */
async function settleOnServer(set: SetState, get: GetState, gameId: string | null) {
  set({ isRequesting: true });
  try {
    const response = await getPlatform().api.post('/dart/play', gameId ? { gameId } : {});
    if (!response.data?.success) throw new Error(response.data?.message || 'Throw failed.');
    const { game, result, wallet, fairness } = response.data.data;

    const position = result.position ?? game.dart_position;
    const ring = ringOfZone(String(result.zone));
    if (!position || ring === null) throw new Error('Unexpected throw result.');

    const risk = riskFromServer(result.difficulty);
    const current: DartsThrow = {
      id: String(game.id),
      risk,
      x: Number(position.x),
      y: Number(position.y),
      ring,
      multiplier: Number(result.multiplier),
    };
    beginServerFairRound(DARTS_GAME_ID, current.id);
    // The board shows the difficulty of the game that was actually thrown.
    set({ risk, status: 'throwing', current, lastResult: null, error: null });

    window.setTimeout(() => {
      if (get().status !== 'throwing' || get().current?.id !== current.id) return;

      syncUserBalance(wallet?.balance);

      const round = mapGameToDartsRound({
        ...game,
        server_seed: null,
        server_seed_hash: fairness?.serverSeedHash ?? game.server_seed_hash,
        client_seed: fairness?.clientSeed ?? game.client_seed,
        nonce: fairness?.nonce ?? game.nonce,
      });
      const bet = Number(result.betAmount);
      const payout = Number(result.payout);
      const isWin = current.multiplier >= 1;

      recordFairRound({
        gameId: DARTS_GAME_ID,
        gameName: DARTS_GAME_NAME,
        id: round.id,
        bet: round.bet,
        multiplier: round.multiplier,
        payout: round.payout,
        outcome: round.outcome,
        timestamp: round.timestamp,
        result: dartsResultOf(round),
        seeds: serverSeedsOf(fairness, game, round),
      });
      clearFairRoundsFor(DARTS_GAME_ID);

      set((prev) => ({
        status: 'idle',
        isRequesting: false,
        lastResult: {
          kind: isWin ? 'win' : 'loss',
          amount: isWin ? payout : round2(bet - payout),
          multiplier: current.multiplier,
          ring: current.ring,
          roundId: round.id,
        },
        history: [round, ...prev.history.filter((r) => r.id !== round.id)].slice(0, HISTORY_SIZE),
      }));
    }, THROW_MS);
  } catch (err) {
    abandonFairRound(DARTS_GAME_ID);
    // The server's balance is the truth (the bet may still be debited): re-sync instead of guessing.
    void getPlatform().session.refreshUser().catch(() => {});
    set({
      status: 'idle',
      isRequesting: false,
      error: errorMessage(err, 'Throw failed. Your bet is kept; try again.'),
    });
  }
}

onDemoModeChange(() => {
  useDartsStore.getState().reset();
  useDartsStore.setState({ history: [], demoHistory: [] });
}, DARTS_GAME_ID);
