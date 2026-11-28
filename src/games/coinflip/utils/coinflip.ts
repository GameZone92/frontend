import type { CoinSide } from '../types';

const HOUSE_EDGE = 0.04;
export const STEP_MULTIPLIER = (1 - HOUSE_EDGE) / 0.5;
export const STREAK_MULT_CAP = 1_000_000;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** One flip. `random` is the round's seeded float source (see core/fair). */
export function flipCoin(random: () => number = Math.random): CoinSide {
  return random() < 0.5 ? 'heads' : 'tails';
}

export function multiplierFor(steps: number): number {
  if (steps <= 0) return 1;
  return Math.min(STREAK_MULT_CAP, round2(Math.pow(STEP_MULTIPLIER, steps)));
}

export function streakChance(more: number): number {
  if (more <= 0) return 1;
  return Math.pow(0.5, more);
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 2) return 'low';
  if (m < 4) return 'mid';
  if (m < 20) return 'high';
  return 'mega';
}

export function sideLabel(side: CoinSide): string {
  return side === 'heads' ? 'Heads' : 'Tails';
}
