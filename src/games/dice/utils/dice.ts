import type { DiceMode } from '../types';

export const MIN_TARGET = 2;
export const MAX_TARGET = 98;
export const TARGET_STEP = 0.01;

const HOUSE_EDGE = 0.04;

const round2 = (n: number) => Math.round(n * 100) / 100;
const round4 = (n: number) => Math.round(n * 10000) / 10000;

export function winChance(target: number, mode: DiceMode): number {
  const t = clampTarget(target);
  return mode === 'under' ? t / 100 : (100 - t) / 100;
}

export function computeMultiplier(target: number, mode: DiceMode): number {
  const chance = winChance(target, mode);
  if (chance <= 0) return 0;
  return round4((1 - HOUSE_EDGE) / chance);
}

/** Roll in [0, 99.99]. `random` is the round's seeded float source (see core/fair). */
export function generateRoll(random: () => number = Math.random): number {
  return Math.floor(random() * 10000) / 100;
}

export function isWin(roll: number, target: number, mode: DiceMode): boolean {
  return mode === 'under' ? roll < target : roll > target;
}

export function clampTarget(n: number): number {
  if (!Number.isFinite(n)) return MIN_TARGET;
  return round2(Math.max(MIN_TARGET, Math.min(MAX_TARGET, n)));
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2.5) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
