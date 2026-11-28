import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { abandonFairRound, beginFairRound, recordFairRound, type FairRoundContext, type FairSeedInfo } from '../../core/fair';
import { getPlatform, isDemoSession } from '../../core/platform';
import {
  FREE_SPIN_GAP_MS,
  SETTLE_PAD_MS,
  RETRIGGER_BANNER_MS,
  slamStops,
  spinTimeline,
  winPresentationMs,
  winTier,
  type SpinTimeline,
  type WinTier,
} from '../animation/animationManager';
import {
  EMPTY_SESSION,
  SlotSession,
  applyFreeSpinsRound,
  applySpin,
  cryptoRandom,
  emptyStats,
  gridFromStops,
  isGameState,
  slotEngine,
  type GameState,
  type Grid,
  type SessionData,
  type SlotStats,
  type SpinRound,
  type Wallet,
} from '../engine';
import { SLOTS_SAMURAI_GAME_ID, SLOTS_SAMURAI_GAME_NAME, slotsSamuraiResultOf } from '../fair';
import type { SlotRecord } from '../types';

const HISTORY_SIZE = 100;
const CONFIG = slotEngine.config;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** The platform wallet (demo balance or the signed-in balance, virtual credits only). */
const wallet: Wallet = {
  getBalance: () => getPlatform().wallet.getBalance(),
  deduct: (amount) => getPlatform().wallet.deduct(amount),
  credit: (amount) => getPlatform().wallet.credit(amount),
};

/** What the reels show before the first spin (a fixed, good-looking set of stops). */
export const INITIAL_GRID: Grid = gridFromStops(slotEngine.strips.base, [5, 17, 41, 73, 128], CONFIG.rows);

/** The one session of this tab; rebuilt from storage on hydrate. */
let session = new SlotSession({ engine: slotEngine, wallet });
/** The session's state now (a call, so TypeScript does not carry a narrowing past a mutation). */
const stateOf = (): GameState => session.state;

// ── timers ────────────────────────────────────────────────────────────────
type TimerTag = 'spin' | 'flow' | 'banner';
const timers = new Map<ReturnType<typeof setTimeout>, TimerTag>();

function later(tag: TimerTag, fn: () => void, ms: number) {
  const id = setTimeout(() => {
    timers.delete(id);
    fn();
  }, Math.max(0, ms));
  timers.set(id, tag);
}

function clearTimers(...tags: TimerTag[]) {
  for (const [id, tag] of timers) {
    if (tags.length === 0 || tags.includes(tag)) {
      clearTimeout(id);
      timers.delete(id);
    }
  }
}

/**
 * Runs `fn` once the frame being prepared has been drawn (in order, never
 * dropped; within ~120 ms even in a hidden tab, where frames are not drawn).
 */
function afterPaint(fn: () => void) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    fn();
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(run, 0));
  setTimeout(run, 120);
}

/** The game screen is mounted: free spins only run while it is. */
let mounted = false;

/** Seeds for the round, or null (unverifiable crypto randomness) if the local pair is unavailable. */
function startFairRound(): FairRoundContext | null {
  try {
    return beginFairRound(SLOTS_SAMURAI_GAME_ID);
  } catch {
    abandonFairRound(SLOTS_SAMURAI_GAME_ID);
    return null;
  }
}

/** The bet as typed, rounded to the cent (the min / max limits are checked when spinning, like the other games' bet inputs). */
export function cleanBet(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value * 100) / 100) : CONFIG.bet.default;
}

/** True when `bet` is within the configured limits. */
export const betInRange = (bet: number): boolean => bet >= CONFIG.bet.min && bet <= CONFIG.bet.max;

function outcomeOf(win: number, cost: number, free: boolean): SlotRecord['outcome'] {
  if (free) return win > 0 ? 'win' : 'loss';
  if (win > cost) return 'win';
  return win === cost && cost > 0 ? 'push' : 'loss';
}

export function recordOfSpin(round: SpinRound): SlotRecord {
  const { outcome } = round;
  return {
    id: round.id,
    kind: round.mode === 'free' ? 'free' : 'spin',
    mode: round.mode,
    timestamp: round.timestamp,
    bet: round.bet,
    cost: round.cost,
    win: round.win,
    multiplier: round.bet > 0 ? round.win / round.bet : 0,
    outcome: outcomeOf(round.win, round.cost, round.mode === 'free'),
    grid: outcome.grid.map((c) => [...c]),
    stops: [...outcome.stops],
    lines: outcome.lineWins.map((w) => ({ line: w.lineIndex + 1, symbol: w.symbol, count: w.count, pay: w.pay })),
    scatterTriggered: outcome.scatter.triggered,
    retriggerAdded: round.retriggerAdded,
    freeSpin: round.freeSpin,
    fairId: round.id,
  };
}

export interface SlotsSamuraiState {
  /** Mirror of the session (immutable). */
  game: SessionData;
  /** Bumped every spin: the reels key their animation off it. */
  spinNo: number;
  /** What the reels showed when the current spin started (they scroll on from it). */
  fromGrid: Grid;
  /** `performance.now()` when the current spin started. */
  spinStartedAt: number;
  timeline: SpinTimeline | null;
  /** Reels that have come to rest in the current spin. */
  stoppedReels: number;
  /** Slam stop: when it happened (ms into the spin) and the new stop times. */
  slam: { at: number; stops: number[] } | null;
  presentation: { key: string; tier: WinTier } | null;
  retrigger: { key: string; added: number } | null;
  /** Seeds of the spin in flight (kept across a reload so the round stays verifiable). */
  pendingSeeds: { roundId: string; seeds: FairSeedInfo | null } | null;

  bet: number;

  history: SlotRecord[];
  demoHistory: SlotRecord[];
  stats: SlotStats;
  demoStats: SlotStats;
  error: string | null;

  setBet: (bet: number) => void;
  /** The Spin button: spins, skips a win on show, or slams the reels to a stop. */
  spin: () => void;
  slamStop: () => void;
  skipPresentation: () => void;
  startFreeSpins: () => void;
  closeResult: () => void;
  /** The game screen mounted: settle anything a reload interrupted and pick the free-spins loop back up. */
  resume: () => void;
  /** The game screen unmounted: pause the loops (a spin in flight still settles). */
  suspend: () => void;
  clearError: () => void;
  resetStats: () => void;
}

/** Can the bet be changed now. */
export const isSettled = (s: Pick<SlotsSamuraiState, 'game'>): boolean => s.game.state === 'IDLE';

/** States of the removed Samurai Bonus that an older save may still hold. */
const RETIRED_STATES = ['SAMURAI_BONUS_INTRO', 'SAMURAI_BONUS'];

/**
 * A saved session, cleaned up: anything left from the removed Samurai Bonus
 * (its states, queued rounds and result screen) is dropped, and a session that
 * was waiting on it moves on to where the game would have gone next.
 */
function sessionFromSave(v: unknown): SessionData {
  if (!v || typeof v !== 'object') return EMPTY_SESSION;
  const d = v as Partial<SessionData> & { state?: unknown };
  const retired = typeof d.state === 'string' && RETIRED_STATES.includes(d.state);
  if (!(isGameState(d.state) || retired) || (d.mode !== 'base' && d.mode !== 'free') || !Array.isArray(d.pending)) return EMPTY_SESSION;

  const pending = d.pending.filter((f) => f?.kind === 'freeSpins');
  const result = d.result?.kind === 'freeSpins' ? d.result : null;
  const data: SessionData = {
    state: isGameState(d.state) ? d.state : 'IDLE',
    mode: d.mode,
    current: d.current ?? null,
    freeSpins: d.freeSpins ?? null,
    pending,
    result,
    lastWin: typeof d.lastWin === 'number' ? d.lastWin : 0,
    sequenceWin: typeof d.sequenceWin === 'number' ? d.sequenceWin : 0,
  };
  const stranded = retired || (data.state === 'FREE_SPINS_INTRO' && pending.length === 0) || (data.state === 'BONUS_RESULT' && !result);
  if (!stranded) return data;
  if (pending.length > 0) return { ...data, state: 'FREE_SPINS_INTRO' };
  if (data.mode === 'free' && data.freeSpins) {
    return data.freeSpins.remaining > 0
      ? { ...data, state: 'FREE_SPINS' }
      : { ...data, state: 'BONUS_RESULT', result: { kind: 'freeSpins', state: data.freeSpins } };
  }
  return { ...data, state: 'IDLE', mode: 'base', freeSpins: null };
}

/** Saved statistics, keeping only the base game and Free Spins sections. */
function statsFromSave(v: unknown): SlotStats {
  const empty = emptyStats();
  const p = (v && typeof v === 'object' ? v : {}) as Partial<SlotStats>;
  return { base: { ...empty.base, ...(p.base ?? {}) }, freeSpins: { ...empty.freeSpins, ...(p.freeSpins ?? {}) } };
}

/** Saved history rows, without the rows of the removed Samurai Bonus. */
const historyFromSave = (v: unknown): SlotRecord[] =>
  Array.isArray(v) ? (v as SlotRecord[]).filter((r) => r?.kind === 'spin' || r?.kind === 'free') : [];

export const useSlotsSamuraiStore = create<SlotsSamuraiState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const sync = (extra: Partial<SlotsSamuraiState> = {}) => set({ game: session.snapshot(), ...extra });

        // `demo`: the wallet the round was played with (captured when it settled), by default the current one.
        const pushRecord = (record: SlotRecord, demo = isDemoSession()) =>
          set((s) =>
            demo
              ? { demoHistory: [record, ...s.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [record, ...s.history].slice(0, HISTORY_SIZE) },
          );

        const applyStats = (fn: (stats: SlotStats) => SlotStats, demo = isDemoSession()) =>
          set((s) => (demo ? { demoStats: fn(s.demoStats) } : { stats: fn(s.stats) }));

        const fail = (err: unknown) => {
          set({ error: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
        };

        /**
         * Records a settled spin: its seeds now; then the history row,
         * statistics and provably-fair snapshot. Those three re-render the history and stats
         * panels, so they run right after the result is on screen: the reels' landing and the
         * win show without waiting for the bookkeeping (it is never skipped, and stays in order).
         */
        const commitSpin = (round: SpinRound) => {
          const pending = get().pendingSeeds;
          const seeds = pending?.roundId === round.id ? pending.seeds : null;
          const demo = isDemoSession();
          afterPaint(() => {
            const record = recordOfSpin(round);
            recordFairRound({
              gameId: SLOTS_SAMURAI_GAME_ID,
              gameName: SLOTS_SAMURAI_GAME_NAME,
              id: round.id,
              bet: round.cost,
              multiplier: record.multiplier,
              payout: round.win,
              outcome: record.outcome,
              timestamp: round.timestamp,
              result: slotsSamuraiResultOf(record),
              seeds,
            });
            pushRecord(record, demo);
            applyStats((s) => applySpin(s, round), demo);
          });
          set({ pendingSeeds: null });
        };

        const startSpin = (bet: number): boolean => {
          const fromGrid = session.snapshot().current?.outcome.grid ?? INITIAL_GRID;
          const fair = startFairRound();
          let round: SpinRound;
          try {
            round = session.spin(bet, fair?.random ?? cryptoRandom);
          } catch (err) {
            if (fair) abandonFairRound(SLOTS_SAMURAI_GAME_ID);
            fail(err);
            return false;
          }
          const timeline = spinTimeline(round.outcome, CONFIG.scatter);
          set((s) => ({
            game: session.snapshot(),
            spinNo: s.spinNo + 1,
            fromGrid,
            spinStartedAt: now(),
            timeline,
            stoppedReels: 0,
            slam: null,
            presentation: null,
            error: null,
            pendingSeeds: { roundId: round.id, seeds: fair?.seeds ?? null },
          }));
          later('spin', () => {
            if (session.state === 'SPINNING') {
              session.beginStopping();
              sync();
            }
          }, timeline.stoppingAt);
          timeline.reelStops.forEach((t, i) => later('spin', () => set({ stoppedReels: i + 1 }), t));
          later('spin', settle, timeline.total + SETTLE_PAD_MS);
          return true;
        };

        const playFreeSpin = () => {
          if (!mounted || session.state !== 'FREE_SPINS') return;
          startSpin(0);
        };

        /** After a spin, a presentation or a result screen: keep the free spins going. */
        const afterSettled = () => {
          if (session.state === 'FREE_SPINS' && mounted) later('flow', playFreeSpin, FREE_SPIN_GAP_MS);
        };

        const finishPresentation = () => {
          clearTimers('flow');
          if (session.state !== 'WIN_PRESENTATION') return;
          session.finishPresentation();
          sync({ presentation: null });
          afterSettled();
        };

        function settle() {
          if (session.state === 'SPINNING') session.beginStopping();
          if (session.state !== 'STOPPING') return;
          const round = session.settleReels();
          commitSpin(round);
          const s = get();
          const retrigger = round.retriggerAdded > 0 ? { key: round.id, added: round.retriggerAdded } : s.retrigger;
          if (round.retriggerAdded > 0) later('banner', () => set({ retrigger: null }), RETRIGGER_BANNER_MS);
          if (stateOf() === 'WIN_PRESENTATION') {
            const tier = winTier(round.bet > 0 ? round.win / round.bet : 0, CONFIG.winTiers);
            const ms = winPresentationMs(tier, round.outcome.lineWins.length, round.mode === 'free');
            sync({ stoppedReels: CONFIG.reels, presentation: { key: round.id, tier }, retrigger });
            later('flow', finishPresentation, ms);
          } else {
            sync({ stoppedReels: CONFIG.reels, retrigger });
            afterSettled();
          }
        }

        return {
          game: EMPTY_SESSION,
          spinNo: 0,
          fromGrid: INITIAL_GRID,
          spinStartedAt: 0,
          timeline: null,
          stoppedReels: CONFIG.reels,
          slam: null,
          presentation: null,
          retrigger: null,
          pendingSeeds: null,

          bet: CONFIG.bet.default,

          history: [],
          demoHistory: [],
          stats: emptyStats(),
          demoStats: emptyStats(),
          error: null,

          setBet: (bet) => {
            if (!isSettled(get())) return;
            set({ bet: cleanBet(bet), error: null });
          },

          spin: () => {
            const state = session.state;
            if (state === 'SPINNING' || state === 'STOPPING') {
              get().slamStop();
              return;
            }
            if (state === 'WIN_PRESENTATION' && session.snapshot().mode === 'base') finishPresentation();
            if (stateOf() !== 'IDLE') return;
            if (!getPlatform().session.isAuthed()) {
              set({ error: 'Sign in or turn on demo play to spin.' });
              return;
            }
            startSpin(get().bet);
          },

          slamStop: () => {
            const s = get();
            if (!s.timeline || s.slam || !(session.state === 'SPINNING' || session.state === 'STOPPING')) return;
            clearTimers('spin');
            const elapsed = now() - s.spinStartedAt;
            const stops = slamStops(s.timeline, elapsed);
            if (session.state === 'SPINNING') session.beginStopping();
            sync({ slam: { at: elapsed, stops } });
            stops.forEach((t, i) => {
              if (i >= get().stoppedReels) later('spin', () => set({ stoppedReels: i + 1 }), t - elapsed);
            });
            later('spin', settle, Math.max(...stops) - elapsed + SETTLE_PAD_MS);
          },

          skipPresentation: finishPresentation,

          startFreeSpins: () => {
            if (session.state !== 'FREE_SPINS_INTRO') return;
            try {
              session.startFreeSpins();
            } catch (err) {
              fail(err);
              return;
            }
            sync();
            later('flow', playFreeSpin, 650);
          },

          closeResult: () => {
            if (session.state !== 'BONUS_RESULT') return;
            const summary = session.closeResult();
            applyStats((st) => applyFreeSpinsRound(st, summary.state));
            sync();
            afterSettled();
          },

          resume: () => {
            mounted = true;
            // Timers still pending: the module stayed loaded (in-app navigation) and the flow is live.
            if ([...timers.values()].some((t) => t === 'spin' || t === 'flow')) return;
            const credited = session.recover();
            if (credited) commitSpin(credited);
            sync({ stoppedReels: CONFIG.reels, timeline: null, slam: null, presentation: null });
            if (session.state === 'FREE_SPINS') later('flow', playFreeSpin, 900);
          },

          suspend: () => {
            mounted = false;
            clearTimers('flow', 'banner');
            if (session.state === 'WIN_PRESENTATION') {
              session.finishPresentation();
              sync({ presentation: null });
            }
            set({ retrigger: null });
          },

          clearError: () => set({ error: null }),
          resetStats: () => set(isDemoSession() ? { demoStats: emptyStats() } : { stats: emptyStats() }),
        };
      },
      {
        name: 'winpeer-slots-samurai',
        version: 1,
        partialize: (s) => ({
          game: s.game,
          pendingSeeds: s.pendingSeeds,
          bet: s.bet,
          history: s.history.slice(0, HISTORY_SIZE),
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          stats: s.stats,
          demoStats: s.demoStats,
        }),
        // Older saves may also hold Turbo and Auto Spin settings (both removed): they are not read.
        merge: (persisted, current) => {
          const p = (persisted ?? {}) as Partial<SlotsSamuraiState>;
          session = new SlotSession({ engine: slotEngine, wallet, data: sessionFromSave(p.game) });
          return {
            ...current,
            game: session.snapshot(),
            pendingSeeds: p.pendingSeeds ?? null,
            bet: cleanBet(typeof p.bet === 'number' ? p.bet : current.bet),
            history: historyFromSave(p.history),
            demoHistory: historyFromSave(p.demoHistory),
            stats: statsFromSave(p.stats),
            demoStats: statsFromSave(p.demoStats),
          };
        },
      },
    ),
  ),
);
