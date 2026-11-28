import type { SlotConfig } from '../engine/config';
import { scattersBefore, type ScatterConfig } from '../engine/scatter';
import type { SpinOutcome } from '../engine/slotEngine';

/**
 * AnimationManager: every timing of the presentation in one place. The store
 * schedules state changes from these numbers and the reels animate with the
 * same ones, so the two stay in step without the engine knowing about either.
 * Nothing here decides an outcome: it only says how long showing one takes.
 */
export interface MotionProfile {
  /** When reel 1 comes to rest, from the spin's start. */
  firstStopMs: number;
  /** Gap between consecutive reel stops. */
  staggerMs: number;
  /** Extra spin of a reel that could complete the Scatters (the tease). */
  anticipationMs: number;
  /** The kick back before the reels drop. */
  windupMs: number;
  /** Deceleration and bounce at the end of each reel. */
  settleMs: number;
  /** Cruising speed, in symbols per second. */
  cellsPerSecond: number;
  /** STOPPING begins this long before the first reel rests. */
  stoppingLeadMs: number;
  /** Each reel starts this much after the one to its left (they kick off in a ripple). */
  startStaggerMs: number;
}

export const MOTION: Readonly<MotionProfile> = {
  firstStopMs: 950,
  staggerMs: 210,
  anticipationMs: 1300,
  windupMs: 140,
  settleMs: 420,
  cellsPerSecond: 26,
  stoppingLeadMs: 420,
  startStaggerMs: 70,
};

export interface SpinTimeline {
  /** When each reel comes to rest, in ms from the spin's start. */
  reelStops: number[];
  /** Reels that spin on to tease a possible Free Spins trigger. */
  anticipation: boolean[];
  /** When the session moves to STOPPING. */
  stoppingAt: number;
  /** When the last reel rests. */
  total: number;
}

/**
 * The reels stop left to right. A qualifying Scatter reel spins longer when
 * every earlier qualifying reel already shows a Scatter and it could complete
 * the trigger.
 */
export function anticipationOf(outcome: Pick<SpinOutcome, 'grid'>, scatter: ScatterConfig): boolean[] {
  return outcome.grid.map((_, reel) => {
    const index = scatter.reels.indexOf(reel);
    return index >= 0 && index >= scatter.required - 1 && scattersBefore(outcome.grid, scatter, reel) === index;
  });
}

export function spinTimeline(outcome: Pick<SpinOutcome, 'grid'>, scatter: ScatterConfig): SpinTimeline {
  const m = MOTION;
  const anticipation = anticipationOf(outcome, scatter);
  let t = m.firstStopMs;
  const reelStops = outcome.grid.map((_, reel) => {
    if (reel > 0) t += m.staggerMs;
    if (anticipation[reel]) t += m.anticipationMs;
    return t;
  });
  return {
    reelStops,
    anticipation,
    stoppingAt: Math.max(0, reelStops[0]! - m.stoppingLeadMs),
    total: reelStops[reelStops.length - 1]!,
  };
}

/** Slam stop: the reels still turning land quickly, left to right, from `elapsed` ms into the spin. */
export function slamStops(timeline: SpinTimeline, elapsed: number): number[] {
  let k = 0;
  return timeline.reelStops.map((t) => (t <= elapsed + 40 ? t : elapsed + 150 + 70 * k++));
}

export type WinTier = 'none' | 'small' | 'big' | 'mega' | 'epic';

/** Presentation tier of a win, from its size in multiples of the bet. */
export function winTier(winX: number, tiers: SlotConfig['winTiers']): WinTier {
  if (winX <= 0) return 'none';
  if (winX >= tiers.epic) return 'epic';
  if (winX >= tiers.mega) return 'mega';
  if (winX >= tiers.big) return 'big';
  return 'small';
}

export const WIN_TIER_LABEL: Record<Exclude<WinTier, 'none' | 'small'>, string> = {
  big: 'Big Win',
  mega: 'Mega Win',
  epic: 'Epic Win',
};

/**
 * How long a win is shown before play moves on (the player can skip it).
 * `fast`: the shorter showing used during Free Spins, which play themselves.
 */
export function winPresentationMs(tier: WinTier, lines: number, fast: boolean): number {
  switch (tier) {
    case 'none':
      return 0;
    case 'small':
      return (fast ? 800 : 1300) + Math.min(lines, 4) * (fast ? 120 : 250);
    case 'big':
      return fast ? 2400 : 3600;
    case 'mega':
      return fast ? 3000 : 4600;
    case 'epic':
      return fast ? 3600 : 5600;
  }
}

/** Pause between free spins. */
export const FREE_SPIN_GAP_MS = 700;
/** Settling margin after the last reel rests before the win is scored on screen. */
export const SETTLE_PAD_MS = 60;
/** How long the "+10 Free Spins" banner shows. */
export const RETRIGGER_BANNER_MS = 2000;

/*
 * Reel motion. A reel's strip column is [final window, the strip symbols that
 * passed before it, the old window]; it scrolls down from showing the old window
 * (offset = distance) to showing the final one (offset 0): a short kick back,
 * a steady cruise, then an ease-out-back settle that overshoots a touch and
 * bounces into place.
 */

/** Overshoot of the settle curve (easeOutBack constant). */
const BACK = 1.2;
/** Starting speed of the settle curve relative to its distance (its slope at 0). */
const BACK_SLOPE = BACK + 3;
const WINDUP_CELLS = 0.32;

const easeOutBack = (x: number): number => {
  const c3 = BACK + 1;
  return 1 + c3 * (x - 1) ** 3 + BACK * (x - 1) ** 2;
};

export interface ReelMotion {
  /** Cells scrolled from the old window to the final one (= filler symbols + 3). */
  distance: number;
  /** Filler symbols between the final and the old window. */
  filler: number;
  /** Offset (in cells) at `t` ms. */
  offsetAt: (t: number) => number;
  duration: number;
}

export function reelMotion(duration: number, rows: number, profile: MotionProfile): ReelMotion {
  const W = Math.min(profile.windupMs, duration * 0.2);
  const S = Math.min(profile.settleMs, duration * 0.5);
  const cruiseMs = Math.max(0, duration - W - S);
  const speed = profile.cellsPerSecond / 1000;
  // The settle's starting speed matches the cruise: it covers speed × S / BACK_SLOPE cells.
  const raw = speed * cruiseMs + (speed * S) / BACK_SLOPE;
  const filler = Math.max(2, Math.round(raw - rows));
  const distance = filler + rows;
  const v = distance / (cruiseMs + S / BACK_SLOPE);
  const settleCells = (v * S) / BACK_SLOPE;

  const offsetAt = (t: number): number => {
    if (t <= 0) return distance;
    if (t < W) return distance + WINDUP_CELLS * Math.sin((Math.PI * t) / W);
    if (t < W + cruiseMs) return distance - v * (t - W);
    if (t < duration) return settleCells * (1 - easeOutBack((t - W - cruiseMs) / S));
    return 0;
  };
  return {
    distance,
    filler,
    offsetAt,
    duration,
  };
}

/** Motion after a slam stop: from `from` cells, straight into the settle over `duration` ms. */
export function slamMotion(from: number, duration: number): (t: number) => number {
  const start = Math.min(from, 3.4);
  return (t) => (t >= duration ? 0 : start * (1 - easeOutBack(Math.max(0, t) / duration)));
}
