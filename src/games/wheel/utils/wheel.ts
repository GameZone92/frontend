import { WHEEL_COLORS } from '../theme';
import type { WheelRisk, WheelSegments } from '../types';

export const SEGMENTS_OPTIONS: WheelSegments[] = [10, 20, 30, 40, 50];

const round2 = (n: number) => Math.round(n * 100) / 100;

function gcd(left: number, right: number): number {
  return right === 0 ? left : gcd(right, left % right);
}

function findCoprimeStep(segments: number) {
  for (let step = Math.floor(segments / 2) + 1; step < segments; step += 1) {
    if (gcd(step, segments) === 1) return step;
  }
  return 1;
}

function spreadMultipliers(multipliers: number[]): number[] {
  const segments = multipliers.length;
  const arranged = Array<number>(segments);
  const step = findCoprimeStep(segments);
  multipliers.forEach((multiplier, index) => {
    arranged[(index * step) % segments] = multiplier;
  });
  return arranged;
}

export function getMultipliers(
  risk: WheelRisk = 'medium',
  segments: WheelSegments = 10,
): number[] {
  if (risk === 'low') {
    const winningCount = Math.round(segments * 0.8);
    const multipliers = [
      ...Array(winningCount).fill(1.2),
      ...Array(segments - winningCount).fill(0),
    ];
    return spreadMultipliers(multipliers);
  }

  if (risk === 'medium') {
    const losingCount = Math.floor(segments * 0.5);
    const remaining = segments - losingCount;
    const threeXCount = Math.max(1, Math.round(segments * 0.05));
    const twoXCount = Math.max(1, Math.round(segments * 0.1));
    const onePointFiveCount = Math.max(0, remaining - threeXCount - twoXCount);
    const multipliers = [
      ...Array(losingCount).fill(0),
      ...Array(onePointFiveCount).fill(1.5),
      ...Array(twoXCount).fill(2),
      ...Array(threeXCount).fill(3),
    ];
    return spreadMultipliers(multipliers.slice(0, segments));
  }

  // risk === 'high'
  const topMultiplier = round2(segments * 0.96);
  const multipliers = [topMultiplier, ...Array(segments - 1).fill(0)];
  return spreadMultipliers(multipliers);
}

/** Index of the slice the wheel stops on. `random` is the round's seeded float source (see core/fair). */
export function generateSegment(segments: number, random: () => number = Math.random): number {
  return Math.min(segments - 1, Math.floor(random() * segments));
}

export function maxMultiplier(
  risk: WheelRisk,
  segments: WheelSegments,
): number {
  return Math.max(...getMultipliers(risk, segments));
}

export function winChance(risk: WheelRisk, segments: WheelSegments): number {
  const mults = getMultipliers(risk, segments);
  const wins = mults.filter((m) => m >= 1).length;
  return wins / segments;
}

export function multiplierTone(
  m: number,
  risk?: WheelRisk,
): 'low' | 'mid' | 'high' | 'mega' | 'med-1.5' | 'med-2' | 'med-3' {
  if (risk === 'medium') {
    if (m === 1.5) return 'med-1.5';
    if (m === 2) return 'med-2';
    if (m === 3) return 'med-3';
  }
  if (m < 1) return 'low';
  if (m < 2) return 'mid';
  if (m < 5) return 'high';
  return 'mega';
}

export type WheelMultiplierTone = ReturnType<typeof multiplierTone>;

/** Legend dot colour for a multiplier (a CSS colour from the wheel theme). */
export function multiplierColor(m: number, risk?: WheelRisk): string {
  const c = WHEEL_COLORS.slice;
  if (m === 0) return 'var(--g-fg)';
  if (risk === 'medium') {
    if (m === 1.5) return c.mid[0];
    if (m === 2) return c.deepMid;
    if (m === 3) return c.high[0];
  }
  if (m < 1.5) return c.low[0];
  if (m < 3) return c.mid[0];
  if (m < 10) return c.high[0];
  return c.mega[0];
}

/** Ring colour of slice number `i` (a CSS colour from the wheel theme). */
export function sliceColor(m: number, i: number, risk?: WheelRisk): string {
  const c = WHEEL_COLORS.slice;
  const k = i % 2 === 0 ? 0 : 1;
  if (risk === 'medium') {
    if (m === 0) return c.zero[0];
    if (m === 1.5) return c.mid[0];
    if (m === 2) return c.deepMid;
    if (m === 3) return c.high[0];
  }
  if (m === 0) return c.zero[k];
  if (m < 1.5) return c.low[k];
  if (m < 3) return c.mid[k];
  if (m < 10) return c.high[k];
  return c.mega[k];
}
