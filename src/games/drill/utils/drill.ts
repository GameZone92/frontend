import type { DrillConfig, DrillId } from '../types';

export const MIN_TARGET = 1.01;
export const MAX_TARGET = 2000000;
export const SLIDER_MAX = 100;
export const TARGET_STEP = 0.01;
export const HOUSE_EDGE = 0.02; // 98% RTP (Stake Original standard)

export const TARGET_PRESETS = [1.5, 2, 5, 10, 25, 100];

export const DRILLS_CONFIG: Record<DrillId, DrillConfig> = {
  cyan_diamond: {
    id: 'cyan_diamond',
    name: 'Diamond',
    shape: 'diamond',
    color: '#38bdf8',
    accentClass: 'text-sky-400',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    borderClass: 'border-sky-400/80',
    bgClass: 'bg-sky-500/15',
    bgPillClass: 'bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.5)]',
    symbol: '◆',
  },
  yellow_circle: {
    id: 'yellow_circle',
    name: 'Circle',
    shape: 'circle',
    color: '#f9c230',
    accentClass: 'text-[#f9c230]',
    glowColor: 'rgba(249, 194, 48, 0.45)',
    borderClass: 'border-[#f9c230]/80',
    bgClass: 'bg-[#f9c230]/15',
    bgPillClass: 'bg-[#f9c230] text-slate-950 shadow-[0_0_16px_rgba(249,194,48,0.45)]',
    symbol: '●',
  },
  green_triangle: {
    id: 'green_triangle',
    name: 'Triangle',
    shape: 'triangle',
    color: '#34d399',
    accentClass: 'text-emerald-400',
    glowColor: 'rgba(52, 211, 153, 0.45)',
    borderClass: 'border-emerald-400/80',
    bgClass: 'bg-emerald-500/15',
    bgPillClass: 'bg-emerald-400 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.5)]',
    symbol: '▲',
  },
};

export const DRILL_IDS: DrillId[] = ['cyan_diamond', 'yellow_circle', 'green_triangle'];

export const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Calculates win chance percentage based on target multiplier and 98% RTP.
 * E.g., for target = 2.00, winChance is (1 - 0.02) / 2 = 0.49 (49.00%)
 */
export function winChance(target: number): number {
  if (target <= 0) return 0;
  return Math.min(98, (1 - HOUSE_EDGE) / target * 100);
}

/**
 * Generates a provably fair drill crash multiplier with 98% RTP.
 * Returns multiplier floored to 2 decimals, capped at 2,000,000x.
 */
export function generateDrillMultiplier(random: () => number = Math.random): number {
  const r = random();
  if (r < HOUSE_EDGE) return 1.0;
  const raw = (1 - HOUSE_EDGE) / (1 - r);
  return Math.min(Math.floor(raw * 100) / 100, MAX_TARGET);
}

export function clampTarget(n: number): number {
  if (!Number.isFinite(n)) return MIN_TARGET;
  return round2(Math.max(MIN_TARGET, Math.min(MAX_TARGET, n)));
}

/**
 * Converts a multiplier to visual depth progress (0 to 100%).
 * Uses logarithmic scaling with power curve so low multipliers (e.g. 1.05x - 1.20x)
 * have clear, visible penetration into the shaft (8-15%), while high multipliers
 * smoothly ascend towards the target line (68%) and deep strata beyond.
 */
export function multiplierToDepthPercent(multiplier: number, target: number): number {
  if (multiplier <= 1.0) return 0;
  if (target <= 1.0) return 0;

  const logM = Math.log(multiplier);
  const logT = Math.log(target);

  if (multiplier < target) {
    const ratio = Math.max(0, Math.min(1, logM / Math.max(0.001, logT)));
    // Power scaling ensures visible shaft penetration even for small multipliers
    const scaledRatio = Math.pow(ratio, 0.45);
    return Math.min(68, Math.max(4, scaledRatio * 68));
  } else {
    // Over target: smoothly extends beyond the target line (68%) between 68% and 90%
    const extraRatio = Math.min(1, Math.max(0, (multiplier - target) / Math.max(0.5, target * 0.8)));
    return 68 + extraRatio * 22;
  }
}
