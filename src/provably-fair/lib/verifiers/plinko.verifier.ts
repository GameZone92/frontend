import type { VerifierContext } from './types';

export const PLINKO_ROWS = [8, 9, 10, 11, 12, 13, 14, 15, 16];

export interface PlinkoFairResult {
  game: 'plinko';
  rows: number;
  slotIndex: number;
}

export function verifyPlinko({ random, params, seeds }: VerifierContext): PlinkoFairResult {
  const rows =
    (seeds as any)?.options?.rows ||
    (seeds as any)?.rows ||
    params.plinkoRows ||
    16;

  let slotIndex = 0;
  for (let i = 0; i < rows; i++) {
    if (random() >= 0.5) slotIndex++;
  }

  return { game: 'plinko', rows, slotIndex };
}
