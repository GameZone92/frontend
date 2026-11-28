import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  RouletteResult,
  RouletteRound,
  RouletteShot,
  RouletteStatus,
  Shooter,
  ShotMark,
} from '../types';
import {
  CHAMBERS,
  DEFAULT_BULLETS,
  canSwitch,
  clampBullets,
  drawLayout,
  forcedShooter,
  multiplierOf,
  restRotation,
  roundMultiplier,
  spinRotation,
} from '../utils/russianRoulette';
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
  createFairRandom,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import {
  fetchActiveBulletGame,
  fetchBulletHistory,
  placeBulletBet,
  playBulletMove,
  type BackendBulletMove,
  type BackendBulletShot,
  type BulletGameRecord,
  type BulletGameResponseData,
} from '../api';
import { RUSSIAN_ROULETTE_GAME_ID, RUSSIAN_ROULETTE_GAME_NAME, rouletteResultOf } from '../fair';

const HISTORY_SIZE = 50;
const HISTORY_PAGE_SIZE = 10;

/** The shooter takes the gun (the enemy raises it, or your hand drags it up) and the cylinder turns. */
export const SPIN_MS = 1800;
/** The hammer falls: muzzle flash or a dry click, before the shot resolves. */
export const FIRE_MS = 900;

const round2 = (n: number) => Math.round(n * 100) / 100;

let shotKey = 0;
/** Bumped on reset, so timers and responses of a round that was reset are dropped. */
let runToken = 0;
/** Demo round in play: its cylinder (hidden from the UI until it ends) and the seeds that drew it. */
let runLayout: boolean[] | null = null;
let runSeeds: FairSeedInfo | null = null;
let activePage0Promise: Promise<{ items: RouletteRound[]; totalPages: number } | null> | null = null;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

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

/** Signed in and not in demo mode: rounds are settled by the backend. */
const isServerMode = () => !isDemoSession() && getPlatform().session.hasUser();

function marksOf(shots: readonly BackendBulletShot[] | null | undefined): ShotMark[] {
  return [...(shots ?? [])]
    .sort((a, b) => a.chamber - b.chamber)
    .map((s) => ({ shooter: s.shooter, fired: s.fired }));
}

/**
 * The cylinder of a finished game: as the backend revealed it, else redrawn from
 * the disclosed server seed, else (older backends) what the shots showed, with
 * the chambers that were never fired left empty.
 */
function layoutOf(row: BulletGameRecord): boolean[] {
  if (row.layout?.length === CHAMBERS) return row.layout;
  if (row.server_seed) {
    const random = createFairRandom({
      serverSeed: row.server_seed,
      clientSeed: row.client_seed,
      nonce: Math.round(toNumber(row.nonce)),
    });
    return drawLayout(random, row.bullet_count);
  }
  const layout = Array.from({ length: CHAMBERS }, () => false);
  for (const shot of row.shots ?? []) layout[shot.chamber] = shot.fired;
  return layout;
}

/** A settled backend game as a history row; null while it is still active. */
function mapRecord(row: BulletGameRecord): RouletteRound | null {
  if (row.status === 'ACTIVE') return null;
  const isLoss = row.status === 'LOST';
  return {
    id: row.id,
    bet: round2(toNumber(row.bet_amount)),
    bullets: clampBullets(row.bullet_count),
    layout: layoutOf(row),
    shooters: marksOf(row.shots).map((s) => s.shooter),
    outcome: isLoss ? 'loss' : 'win',
    multiplier: isLoss ? 0 : round2(toNumber(row.multiplier, 1)),
    payout: isLoss ? 0 : round2(toNumber(row.payout)),
    timestamp: parseTimestamp(row.ended_at ?? row.created_at),
    serverSeed: row.server_seed ?? undefined,
    serverSeedHash: row.server_seed_hash,
    clientSeed: row.client_seed,
    nonce: Math.round(toNumber(row.nonce)),
    source: 'server',
  };
}

export interface RussianRouletteState {
  betInput: number;
  bullets: number;

  status: RouletteStatus;
  /** Stake of the round in play (or of the last one). */
  bet: number;
  /** Shots resolved so far in the round on screen; shot `i` used chamber `i`. */
  shots: ShotMark[];
  /** The shot on screen (kept after the round ends, until the next bet). */
  shot: RouletteShot | null;
  /** The whole cylinder, shown once the round is over. */
  revealed: boolean[] | null;
  /** Cylinder rotation in degrees, carried across shots so every spin turns on. */
  rotation: number;
  lastResult: RouletteResult | null;

  /** Backend rounds (first page), signed in. */
  history: RouletteRound[];
  /** Local rounds, demo mode. */
  demoHistory: RouletteRound[];

  /** Backend id of the round in play; null when idle or in a demo round. */
  gameId: string | null;
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setBullets: (n: number) => void;
  /** Restores a backend round still in play (signed in). */
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: RouletteRound[]; totalPages: number } | null>;
  /** Shoots yourself. The first Fire places the bet and starts the round. */
  fire: () => void;
  /** Hands the gun to the enemy for one automatic shot. Opens after your own shot. */
  switchTurn: () => void;
  reset: () => void;
  clearDemoSession: () => void;
}

export const useRussianRouletteStore = create<RussianRouletteState>()(
  persist(
    subscribeWithSelector((set, get) => {
      const idleState = {
        status: 'idle' as RouletteStatus,
        shots: [] as ShotMark[],
        shot: null,
        revealed: null,
        lastResult: null,
        gameId: null,
        error: null,
      };

      /**
       * Plays one shot on screen: the shooter takes the gun and the cylinder
       * spins while `fired` resolves (the server's answer, or the demo
       * cylinder), then the hammer falls. Resolves once the hammer has fallen,
       * with whether the chamber fired; null if the round was reset meanwhile.
       * Rejects (without touching the state) if `fired` does.
       */
      const animateShot = async (shooter: Shooter, fired: Promise<boolean>): Promise<boolean | null> => {
        const token = runToken;
        const { shots, rotation } = get();
        const chamber = shots.length;
        shotKey += 1;
        const key = shotKey;

        // `fired` is only read once the hammer falls, so the spin can start before the answer.
        set({
          status: 'spinning',
          shot: { key, shooter, chamber, fired: false },
          rotation: spinRotation(rotation, chamber),
          lastResult: null,
          error: null,
        });

        const [result] = await Promise.all([fired, wait(SPIN_MS)]);
        if (token !== runToken) return null;
        set({ status: 'firing', shot: { key, shooter, chamber, fired: result } });

        await wait(FIRE_MS);
        return token === runToken ? result : null;
      };

      /** Ends the round on screen and files it in the history of its mode. */
      const finishRound = (round: RouletteRound, seeds: FairSeedInfo | null, banked: number) => {
        recordFairRound({
          gameId: RUSSIAN_ROULETTE_GAME_ID,
          gameName: RUSSIAN_ROULETTE_GAME_NAME,
          id: round.id,
          bet: round.bet,
          multiplier: round.multiplier,
          payout: round.payout,
          outcome: round.outcome,
          timestamp: round.timestamp,
          result: rouletteResultOf(round),
          seeds,
        });
        clearFairRoundsFor(RUSSIAN_ROULETTE_GAME_ID);

        const win = round.outcome === 'win';
        const key = round.source === 'server' ? 'history' : 'demoHistory';
        set((s) => ({
          status: 'idle',
          gameId: null,
          bet: round.bet,
          bullets: round.bullets,
          shots: marksOfRound(round),
          revealed: round.layout,
          lastResult: {
            id: round.id,
            kind: round.outcome,
            amount: win ? round.payout : round.bet,
            multiplier: win ? round.multiplier : banked,
            bullets: round.bullets,
            shots: round.shooters.length,
          },
          [key]: [round, ...s[key]].slice(0, HISTORY_SIZE),
        }));
      };

      const marksOfRound = (r: RouletteRound): ShotMark[] =>
        r.shooters.map((shooter, i) => ({ shooter, fired: r.layout[i] ?? false }));

      // ---- Server rounds (signed in) ----

      const settleServerGame = (data: BulletGameResponseData) => {
        syncUserBalance(data.wallet?.balance);
        const round = mapRecord({ ...data.game, layout: data.result.layout ?? data.game.layout });
        if (!round) return;
        finishRound(
          round,
          {
            serverSeedHash: data.fairness.serverSeedHash,
            serverSeed: data.game.server_seed ?? null,
            clientSeed: data.fairness.clientSeed,
            nonce: Math.round(toNumber(data.fairness.nonce)),
            source: 'server',
          },
          toNumber(data.result.multiplier, 1),
        );
      };

      /**
       * Sends a move and plays its shots on screen: the move's own shot (spinning
       * while the request is in flight), then any forced shots the server played
       * after it. `startsRound`: the request is the bet, so a failure goes back to idle.
       */
      const playServerMove = async (
        shooter: Shooter,
        request: () => Promise<{ data?: BulletGameResponseData }>,
        startsRound: boolean,
      ) => {
        const token = runToken;
        const from = get().shots.length;
        const previousShot = get().shot;
        let data: BulletGameResponseData | null = null;

        const answer = request().then((res) => {
          const body = res.data;
          if (!body) throw new Error('Unable to resolve the shot.');
          if (token !== runToken) return body;
          data = body;
          if (body.result.status === 'ACTIVE') {
            beginServerFairRound(RUSSIAN_ROULETTE_GAME_ID, body.result.gameId);
            set({ gameId: body.result.gameId });
          }
          // The stake leaves at once; a win's balance waits for the enemy to fall.
          if (startsRound && body.result.status !== 'WON') syncUserBalance(body.wallet?.balance);
          return body;
        });

        set({ isSubmitting: true, error: null });
        try {
          const first = answer.then((body) => {
            const shot = marksOf(body.result.shots)[from];
            if (!shot) throw new Error('Unable to resolve the shot.');
            return shot.fired;
          });

          let current = shooter;
          let fired = await animateShot(current, first);
          // The request has answered by now (the hammer only falls once it does).
          const body = data as BulletGameResponseData | null;
          if (fired === null || !body) return;
          const marks = marksOf(body.result.shots);

          // The move's shot, then any forced shots that played after it.
          for (let i = from; ; ) {
            const next = [...get().shots, { shooter: current, fired }];
            if (fired || i + 1 >= marks.length) {
              if (body.result.status === 'ACTIVE') {
                set({ shots: marks, status: 'ready' });
              } else {
                settleServerGame(body);
              }
              return;
            }
            set({ shots: next, status: 'ready' });
            i += 1;
            current = marks[i].shooter;
            fired = await animateShot(current, Promise.resolve(marks[i].fired));
            if (fired === null) return;
          }
        } catch (error) {
          if (token !== runToken) return;
          const message = errorMessage(error, startsRound ? 'Unable to place the bet.' : 'Unable to resolve the shot.');
          set(
            startsRound
              ? { ...idleState, error: message }
              : { status: 'ready', shot: previousShot, error: message },
          );
          // The server already has a game in play that this screen lost track of: pick it up.
          if ((error as { response?: { status?: number } }).response?.status === 409) {
            set({ isSubmitting: false });
            void get().hydrate();
          }
        } finally {
          if (token === runToken) set({ isSubmitting: false });
        }
      };

      // ---- Demo rounds: drawn locally from the provably fair pair ----

      const startDemoRound = (): boolean => {
        const { betInput, bullets } = get();
        if (!getPlatform().wallet.deduct(betInput)) {
          set({ error: 'Insufficient balance' });
          return false;
        }
        try {
          const fair = beginFairRound(RUSSIAN_ROULETTE_GAME_ID);
          runLayout = drawLayout(fair.random, bullets);
          runSeeds = fair.seeds;
        } catch (err) {
          getPlatform().wallet.credit(betInput);
          set({ error: (err as Error).message || 'Unable to start the round.' });
          return false;
        }
        set({ ...idleState, bet: betInput });
        return true;
      };

      /** Ends a demo round: the enemy was shot (win) or you were (loss). */
      const settleDemoRound = (shots: ShotMark[], outcome: 'win' | 'loss') => {
        const { bet, bullets } = get();
        const layout = runLayout;
        if (!layout) return;
        const seeds = runSeeds;
        runLayout = null;
        runSeeds = null;

        const win = outcome === 'win';
        const banked = roundMultiplier(multiplierOf(bullets, shots));
        const multiplier = win ? banked : 0;
        const payout = win ? round2(bet * multiplier) : 0;
        if (payout > 0) getPlatform().wallet.credit(payout);

        finishRound(
          {
            id: uid(),
            bet,
            bullets,
            layout,
            shooters: shots.map((s) => s.shooter),
            outcome,
            multiplier,
            payout,
            timestamp: Date.now(),
            serverSeed: seeds?.serverSeed ?? undefined,
            serverSeedHash: seeds?.serverSeedHash,
            clientSeed: seeds?.clientSeed,
            nonce: seeds?.nonce,
            source: 'local',
          },
          seeds,
          banked,
        );
      };

      /** Plays `shooter`'s shot on the demo cylinder, then any forced shot that follows. */
      const playDemoShot = async (shooter: Shooter) => {
        let current: Shooter | null = shooter;
        while (current && runLayout) {
          const fired = await animateShot(current, Promise.resolve(runLayout[get().shots.length] ?? true));
          if (fired === null) return;
          const next = [...get().shots, { shooter: current, fired }];
          if (fired) {
            settleDemoRound(next, current === 'enemy' ? 'win' : 'loss');
            return;
          }
          // A click: you survived (the multiplier grows) or the enemy did (it does not).
          set({ shots: next, status: 'ready' });
          // Only loaded chambers left: the gun passes on and the last shot plays by itself.
          current = forcedShooter(get().bullets, next);
        }
      };

      const isDemoRound = () => get().gameId == null && runLayout != null;

      const sendMove = (shooter: Shooter, move: BackendBulletMove) => {
        const gameId = get().gameId;
        if (!gameId) return;
        void playServerMove(shooter, () => playBulletMove({ gameId, move }), false);
      };

      return {
        ...idleState,
        betInput: 10,
        bullets: DEFAULT_BULLETS,
        bet: 0,
        rotation: 0,

        history: [],
        demoHistory: [],
        isHydrating: false,
        isSubmitting: false,

        setBetInput: (v) => {
          if (get().status !== 'idle' || get().isSubmitting) return;
          set({ betInput: Math.max(0, round2(v)) });
        },

        setBullets: (n) => {
          if (get().status !== 'idle' || get().isSubmitting) return;
          // Loading again clears the previous round's cylinder from view.
          set({ bullets: clampBullets(n), shots: [], revealed: null });
        },

        hydrate: async () => {
          if (get().isHydrating) return;

          if (!isServerMode()) {
            // Keep a demo round that is still in progress.
            if (get().status !== 'idle' && get().gameId == null) return;
            clearFairRoundsFor(RUSSIAN_ROULETTE_GAME_ID);
            set({ ...idleState, isHydrating: false, isSubmitting: false });
            return;
          }

          const token = runToken;
          set({ isHydrating: true, error: null });
          try {
            const active = (await fetchActiveBulletGame()).data;
            if (token !== runToken) return;
            clearFairRoundsFor(RUSSIAN_ROULETTE_GAME_ID);
            if (active && active.result.status === 'ACTIVE') {
              const { result } = active;
              const marks = marksOf(result.shots);
              const last = marks[marks.length - 1];
              beginServerFairRound(RUSSIAN_ROULETTE_GAME_ID, result.gameId);
              shotKey += 1;
              set({
                ...idleState,
                status: 'ready',
                gameId: result.gameId,
                bet: round2(toNumber(result.betAmount)),
                bullets: clampBullets(result.bullets),
                shots: marks,
                shot: last
                  ? { key: shotKey, shooter: last.shooter, chamber: marks.length - 1, fired: last.fired }
                  : null,
                rotation: restRotation(Math.max(0, marks.length - 1)),
              });
            } else if (get().status !== 'idle') {
              set(idleState);
            }
          } catch (error) {
            if (token === runToken) set({ error: errorMessage(error, 'Unable to load the Bullet game.') });
          } finally {
            if (token === runToken) set({ isHydrating: false });
          }
        },

        fetchHistoryPage: async (pageIndex) => {
          if (!isServerMode()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const response = (await fetchBulletHistory(pageIndex + 1, HISTORY_PAGE_SIZE)).data;
              const items = (response?.items ?? response?.data ?? [])
                .map(mapRecord)
                .filter((r): r is RouletteRound => r !== null);
              const totalPages = Math.max(
                1,
                response?.pagination?.totalPages ??
                  Math.ceil((response?.total_count ?? items.length) / HISTORY_PAGE_SIZE),
              );
              if (pageIndex === 0) set({ history: items });
              return { items, totalPages };
            } catch (error) {
              console.error('Failed to fetch Bullet history:', error);
              return null;
            } finally {
              if (pageIndex === 0) activePage0Promise = null;
            }
          })();

          if (pageIndex === 0) activePage0Promise = promise;
          return promise;
        },

        fire: () => {
          const { status, isSubmitting, isHydrating, betInput, bullets } = get();
          if (isSubmitting || isHydrating) return;

          if (status === 'idle') {
            if (betInput <= 0) return;
            if (isServerMode()) {
              set({ ...idleState, bet: betInput });
              void playServerMove('player', () => placeBulletBet({ betAmount: betInput, bulletCount: bullets }), true);
              return;
            }
            if (!startDemoRound()) return;
            void playDemoShot('player');
            return;
          }

          if (status !== 'ready') return;
          if (isDemoRound()) void playDemoShot('player');
          else sendMove('player', 'FIRE');
        },

        switchTurn: () => {
          const { status, shots, isSubmitting } = get();
          if (status !== 'ready' || isSubmitting || !canSwitch(shots)) return;
          if (isDemoRound()) void playDemoShot('enemy');
          else sendMove('enemy', 'SWITCH');
        },

        reset: () => {
          runToken += 1;
          runLayout = null;
          runSeeds = null;
          clearFairRoundsFor(RUSSIAN_ROULETTE_GAME_ID);
          set({ ...idleState, isHydrating: false, isSubmitting: false });
        },

        clearDemoSession: () => set({ demoHistory: [] }),
      };
    }),
    {
      name: 'winpeer-russian-roulette',
      version: 4,
      // v1/v2 stored one shot per round with no cylinder: start the demo ledger over.
      // v3 kept signed-in rounds locally; they now come from the backend.
      migrate: (persisted, version) => {
        const state = persisted as Partial<RussianRouletteState>;
        return {
          betInput: state.betInput,
          bullets: state.bullets,
          demoHistory: version < 3 ? [] : (state.demoHistory ?? []),
        } as unknown as RussianRouletteState;
      },
      partialize: (s) => ({
        betInput: s.betInput,
        bullets: s.bullets,
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
      }),
    },
  ),
);

onDemoModeChange((enabled) => {
  const store = useRussianRouletteStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useRussianRouletteStore.setState({ history: [] });
    if (getPlatform().session.isAuthed()) void store.hydrate();
  }
}, RUSSIAN_ROULETTE_GAME_ID);
