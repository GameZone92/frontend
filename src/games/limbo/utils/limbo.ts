export const MIN_TARGET = 1.01;
export const MAX_TARGET = 1000;
export const TARGET_STEP = 0.01;
/**
 * Positions on the controls' target slider. Each one is ~1.16% apart, more than
 * the rounding below (at most 1%), so every arrow-key press changes the target.
 */
export const SLIDER_STEPS = 600;

/**
 * The rolled-result ball on the gauge: silver whatever the outcome (the orb and
 * the number carry win / bust). Shared by the game stage and the verify view.
 */
export const MARKER_COLOR =
  'var(--g-limbo-marker, color-mix(in oklab, var(--g-fg) 55%, var(--g-muted)))';

const HOUSE_EDGE = 0.04;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function winChance(target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, (1 - HOUSE_EDGE) / target);
}

/**
 * Result multiplier of a round: 1.00x with the house-edge probability, else
 * (1 - edge) / (1 - r), floored to cents and capped. `random` is the round's
 * seeded float source (see core/fair).
 */
export function generateMultiplier(random: () => number = Math.random): number {
  const r = random();
  if (r < HOUSE_EDGE) return 1.0;
  const raw = (1 - HOUSE_EDGE) / (1 - r);
  return Math.min(Math.floor(raw * 100) / 100, 1_000_000);
}

export function clampTarget(n: number): number {
  if (!Number.isFinite(n)) return MIN_TARGET;
  return round2(Math.max(MIN_TARGET, Math.min(MAX_TARGET, n)));
}

/**
 * Log scale shared by the stage gauge and the controls slider, so both put a
 * multiplier at the same spot: 1x → 0, 10x → 1/3, 100x → 2/3, MAX_TARGET → 1.
 */
export function targetToScale(m: number): number {
  return Math.max(0, Math.min(1, Math.log(Math.max(1, m)) / Math.log(MAX_TARGET)));
}

/** Inverse of `targetToScale`, rounded to cents below 10x, dimes below 100x, then whole numbers. */
export function scaleToTarget(scale: number): number {
  const m = Math.exp(Math.max(0, Math.min(1, scale)) * Math.log(MAX_TARGET));
  const unit = m >= 100 ? 1 : m >= 10 ? 0.1 : 0.01;
  return clampTarget(Math.round(m / unit) * unit);
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2.5) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
