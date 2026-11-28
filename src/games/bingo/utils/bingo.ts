import type { DepthTone } from '../../core';
import type { BingoCard, BingoCardResult, BingoLinePattern } from '../types';

export const BINGO_TOTAL_NUMBERS = 50;
export const BINGO_DRAW_COUNT = 20;

export const BINGO_LINE_MULTIPLIERS: Record<number, number> = {
  1: 5,
  2: 47,
  3: 260,
  4: 520,
  5: 1000,
  6: 10000,
};

export function getLineMultiplier(linesCount: number): number {
  if (linesCount <= 0) return 0;
  if (linesCount >= 6) return BINGO_LINE_MULTIPLIERS[6]!;
  return BINGO_LINE_MULTIPLIERS[linesCount] ?? 0;
}

export const ALL_LINE_PATTERNS: BingoLinePattern[] = [
  // 5 Rows
  { type: 'row', index: 0, indices: [0, 1, 2, 3, 4] },
  { type: 'row', index: 1, indices: [5, 6, 7, 8, 9] },
  { type: 'row', index: 2, indices: [10, 11, 12, 13, 14] },
  { type: 'row', index: 3, indices: [15, 16, 17, 18, 19] },
  { type: 'row', index: 4, indices: [20, 21, 22, 23, 24] },

  // 5 Columns
  { type: 'col', index: 0, indices: [0, 5, 10, 15, 20] },
  { type: 'col', index: 1, indices: [1, 6, 11, 16, 21] },
  { type: 'col', index: 2, indices: [2, 7, 12, 17, 22] },
  { type: 'col', index: 3, indices: [3, 8, 13, 18, 23] },
  { type: 'col', index: 4, indices: [4, 9, 14, 19, 24] },

  // 2 Diagonals
  { type: 'diag', index: 0, indices: [0, 6, 12, 18, 24] },
  { type: 'diag', index: 1, indices: [4, 8, 12, 16, 20] },
];

/**
 * Generate a single 5x5 Bingo Card with 24 distinct numbers from 1 to 50,
 * and the center cell (index 12) set to 0 (Free space).
 */
export function generateBingoCard(randomFn: () => number = Math.random): BingoCard {
  // Pool of numbers 1 to 50
  const pool = Array.from({ length: BINGO_TOTAL_NUMBERS }, (_, i) => i + 1);

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    const temp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = temp;
  }

  // Take 24 numbers
  const picked = pool.slice(0, 24);

  // Distribute into 5x5 card with center free
  const card: number[] = [];
  let pickIdx = 0;
  for (let i = 0; i < 25; i += 1) {
    if (i === 12) {
      card.push(0); // Free Center Space (Star)
    } else {
      card.push(picked[pickIdx++]!);
    }
  }

  return card;
}

/**
 * Generate N Bingo Cards.
 */
export function generateBingoCards(count: number, randomFn: () => number = Math.random): BingoCard[] {
  const cards: BingoCard[] = [];
  for (let i = 0; i < count; i += 1) {
    cards.push(generateBingoCard(randomFn));
  }
  return cards;
}

/**
 * Draw 20 unique random balls from 1 to 50.
 */
export function drawBingoBalls(randomFn: () => number = Math.random): number[] {
  const pool = Array.from({ length: BINGO_TOTAL_NUMBERS }, (_, i) => i + 1);
  const drawn: number[] = [];

  for (let i = 0; i < BINGO_DRAW_COUNT; i += 1) {
    const idx = Math.floor(randomFn() * pool.length);
    drawn.push(pool[idx]!);
    pool.splice(idx, 1);
  }

  return drawn;
}

/**
 * Evaluate a Bingo Card against drawn numbers.
 */
export function evaluateCard(
  card: BingoCard,
  drawnNumbers: number[],
  cardIndex: number = 0,
  betPerCard: number = 1,
): BingoCardResult {
  const drawnSet = new Set(drawnNumbers);
  const completedLines: BingoLinePattern[] = [];

  for (const pattern of ALL_LINE_PATTERNS) {
    let lineComplete = true;
    for (const cellIdx of pattern.indices) {
      const val = card[cellIdx]!;
      // Center cell is 0 (free space, always marked)
      if (val !== 0 && !drawnSet.has(val)) {
        lineComplete = false;
        break;
      }
    }
    if (lineComplete) {
      completedLines.push(pattern);
    }
  }

  const multiplier = getLineMultiplier(completedLines.length);
  const payout = Math.round(betPerCard * multiplier * 100) / 100;

  return {
    cardIndex,
    linesCount: completedLines.length,
    lines: completedLines,
    multiplier,
    payout,
  };
}

/** Ball colour role by number range (1-10, 11-20 … 41-50), as a theme tone. */
export function ballTone(num: number): DepthTone {
  if (num <= 10) return 'danger';
  if (num <= 20) return 'info';
  if (num <= 30) return 'success';
  if (num <= 40) return 'violet';
  return 'gold';
}
