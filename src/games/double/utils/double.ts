import type { DoubleColor } from '../types';

export const TILE_COUNT = 15;

export function colorForNumber(n: number): DoubleColor {
  if (n === 0) return 'green';
  if (n >= 1 && n <= 7) return 'red';
  return 'black';
}

export const PAYOUT_BY_COLOR: Record<DoubleColor, number> = {
  red: 2,
  black: 2,
  green: 14,
};

export const TILE_SEQUENCE: number[] = [
  0, 11, 5, 10, 6, 9, 7, 8, 1, 14, 2, 13, 3, 12, 4,
];

/** Winning number (0–14). `random` is the round's seeded float source (see core/fair). */
export function rollNumber(random: () => number = Math.random): number {
  return Math.min(TILE_COUNT - 1, Math.floor(random() * TILE_COUNT));
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1) return 'low';
  if (m < 14) return 'high';
  return 'mega';
}

export function colorLabel(c: DoubleColor): string {
  return c === 'red' ? 'Red' : c === 'green' ? 'Green' : 'Black';
}
