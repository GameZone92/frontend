import type { BarsDifficulty, BarsResult } from '../types';

export const GRID_COLS = 5;
export const GRID_ROWS = 6;
export const TOTAL_BARS = GRID_COLS * GRID_ROWS; // 30
export const MIN_PICKS = 1;
export const MAX_PICKS = 5;
export const HOUSE_EDGE = 0.02;

/**
 * Multiplier ladders matching Stake Originals Bars (https://stake.ac/casino/games/bars)
 * Based on 98.00% RTP (2.00% house edge).
 */
export const MULTIPLIER_LADDERS: Record<
  BarsDifficulty,
  Record<number, number[]>
> = {
  easy: {
    1: [0.0, 1.8],
    2: [0.08, 0.45, 1.2, 2.2],
    3: [0.08, 0.25, 0.8, 2.8],
    4: [0.08, 0.18, 0.4, 1.1, 3.5],
    5: [0.08, 0.12, 0.24, 0.3, 0.6, 1.0, 1.8],
  },
  medium: {
    1: [0.0, 3.5],
    2: [0.2, 0.8, 8.0],
    3: [0.15, 0.4, 2.5, 20.0],
    4: [0.1, 0.3, 1.2, 6.0, 50.0],
    5: [0.15, 0.3, 0.6, 1.2, 2.5, 5.0, 10.0, 25.0],
  },
  hard: {
    1: [0.0, 8.0],
    2: [0.3, 1.5, 25.0],
    3: [0.2, 0.8, 5.0, 75.0],
    4: [0.15, 0.5, 2.5, 15.0, 200.0],
    5: [0.25, 0.75, 1.5, 3.5, 8.0, 20.0, 50.0, 200.0],
  },
  expert: {
    1: [0.0, 25.0],
    2: [0.5, 4.0, 100.0],
    3: [0.3, 1.5, 15.0, 500.0],
    4: [0.2, 1.0, 8.0, 60.0, 1200.0],
    5: [0.5, 1.5, 5.0, 15.0, 50.0, 150.0, 500.0, 3000.0],
  },
};

/**
 * Calibrated tile pools per difficulty and pick count.
 * Mathematically engineered for an exact Expected Value (EV) of 98.00% (2% house edge),
 * matching Stake's certified RTP and low hit-rate mechanics.
 */
export const DIFFICULTY_POOLS_BY_PICK: Record<
  BarsDifficulty,
  Record<number, { value: number; weight: number }[]>
> = {
  easy: {
    1: [
      { value: 0.0, weight: 45.556 },
      { value: 1.8, weight: 54.444 },
    ],
    2: [
      { value: 0.0, weight: 1.303 },
      { value: 0.08, weight: 46.445 },
      { value: 0.45, weight: 30.964 },
      { value: 1.2, weight: 15.482 },
      { value: 2.2, weight: 5.806 },
    ],
    3: [
      { value: 0.0, weight: 4.708 },
      { value: 0.08, weight: 48.951 },
      { value: 0.25, weight: 29.371 },
      { value: 0.8, weight: 13.054 },
      { value: 2.8, weight: 3.916 },
    ],
    4: [
      { value: 0.0, weight: 14.346 },
      { value: 0.08, weight: 43.066 },
      { value: 0.18, weight: 23.926 },
      { value: 0.4, weight: 11.963 },
      { value: 1.1, weight: 4.785 },
      { value: 3.5, weight: 1.914 },
    ],
    5: [
      { value: 0.0, weight: 27.386 },
      { value: 0.08, weight: 23.614 },
      { value: 0.12, weight: 17.711 },
      { value: 0.24, weight: 11.807 },
      { value: 0.3, weight: 8.265 },
      { value: 0.6, weight: 5.904 },
      { value: 1.0, weight: 3.542 },
      { value: 1.8, weight: 1.771 },
    ],
  },
  medium: {
    1: [
      { value: 0.0, weight: 72.0 },
      { value: 3.5, weight: 28.0 },
    ],
    2: [
      { value: 0.0, weight: 22.772 },
      { value: 0.2, weight: 53.261 },
      { value: 0.8, weight: 21.304 },
      { value: 8.0, weight: 2.663 },
    ],
    3: [
      { value: 0.0, weight: 45.218 },
      { value: 0.15, weight: 34.69 },
      { value: 0.4, weight: 14.454 },
      { value: 2.5, weight: 5.204 },
      { value: 20.0, weight: 0.434 },
    ],
    4: [
      { value: 0.0, weight: 53.888 },
      { value: 0.1, weight: 27.886 },
      { value: 0.3, weight: 11.951 },
      { value: 1.2, weight: 4.98 },
      { value: 6.0, weight: 1.195 },
      { value: 50.0, weight: 0.1 },
    ],
    5: [
      { value: 0.0, weight: 68.757 },
      { value: 0.15, weight: 13.643 },
      { value: 0.3, weight: 8.186 },
      { value: 0.6, weight: 4.548 },
      { value: 1.2, weight: 2.729 },
      { value: 2.5, weight: 1.364 },
      { value: 5.0, weight: 0.546 },
      { value: 10.0, weight: 0.182 },
      { value: 25.0, weight: 0.045 },
    ],
  },
  hard: {
    1: [
      { value: 0.0, weight: 87.75 },
      { value: 8.0, weight: 12.25 },
    ],
    2: [
      { value: 0.0, weight: 53.882 },
      { value: 0.3, weight: 32.941 },
      { value: 1.5, weight: 12.353 },
      { value: 25.0, weight: 0.824 },
    ],
    3: [
      { value: 0.0, weight: 69.592 },
      { value: 0.2, weight: 20.165 },
      { value: 0.8, weight: 8.066 },
      { value: 5.0, weight: 2.016 },
      { value: 75.0, weight: 0.161 },
    ],
    4: [
      { value: 0.0, weight: 77.619 },
      { value: 0.15, weight: 14.412 },
      { value: 0.5, weight: 5.765 },
      { value: 2.5, weight: 1.729 },
      { value: 15.0, weight: 0.432 },
      { value: 200.0, weight: 0.043 },
    ],
    5: [
      { value: 0.0, weight: 86.769 },
      { value: 0.25, weight: 6.759 },
      { value: 0.75, weight: 3.379 },
      { value: 1.5, weight: 1.69 },
      { value: 3.5, weight: 0.811 },
      { value: 8.0, weight: 0.406 },
      { value: 20.0, weight: 0.135 },
      { value: 50.0, weight: 0.041 },
      { value: 200.0, weight: 0.01 },
    ],
  },
  expert: {
    1: [
      { value: 0.0, weight: 96.08 },
      { value: 25.0, weight: 3.92 },
    ],
    2: [
      { value: 0.0, weight: 79.035 },
      { value: 0.5, weight: 14.848 },
      { value: 4.0, weight: 5.939 },
      { value: 100.0, weight: 0.178 },
    ],
    3: [
      { value: 0.0, weight: 85.669 },
      { value: 0.3, weight: 9.538 },
      { value: 1.5, weight: 3.974 },
      { value: 15.0, weight: 0.795 },
      { value: 500.0, weight: 0.024 },
    ],
    4: [
      { value: 0.0, weight: 87.967 },
      { value: 0.2, weight: 7.795 },
      { value: 1.0, weight: 3.341 },
      { value: 8.0, weight: 0.78 },
      { value: 60.0, weight: 0.111 },
      { value: 1200.0, weight: 0.006 },
    ],
    5: [
      { value: 0.0, weight: 95.979 },
      { value: 0.5, weight: 2.198 },
      { value: 1.5, weight: 1.099 },
      { value: 5.0, weight: 0.44 },
      { value: 15.0, weight: 0.183 },
      { value: 50.0, weight: 0.073 },
      { value: 150.0, weight: 0.022 },
      { value: 500.0, weight: 0.005 },
      { value: 3000.0, weight: 0.001 },
    ],
  },
};

export const DIFFICULTY_CONFIG: Record<
  BarsDifficulty,
  {
    name: string;
    description: string;
    maxWin: string;
    volatility: string;
    badgeTone: 'info' | 'gold' | 'win' | 'loss';
    pool: { value: number; weight: number }[];
  }
> = {
  easy: {
    name: 'Easy',
    description: 'Frequent wins with safe, steady multipliers',
    maxWin: '25.00x',
    volatility: 'Low',
    badgeTone: 'win',
    pool: DIFFICULTY_POOLS_BY_PICK.easy[5]!,
  },
  medium: {
    name: 'Medium',
    description: 'Balanced risk and reward with solid multipliers',
    maxWin: '100.00x',
    volatility: 'Medium',
    badgeTone: 'info',
    pool: DIFFICULTY_POOLS_BY_PICK.medium[5]!,
  },
  hard: {
    name: 'Hard',
    description: 'High volatility with potent payouts',
    maxWin: '500.00x',
    volatility: 'High',
    badgeTone: 'gold',
    pool: DIFFICULTY_POOLS_BY_PICK.hard[5]!,
  },
  expert: {
    name: 'Expert',
    description: 'Extreme volatility chasing colossal multipliers up to 3,000x',
    maxWin: '3,000.00x',
    volatility: 'Extreme',
    badgeTone: 'gold',
    pool: DIFFICULTY_POOLS_BY_PICK.expert[5]!,
  },
};

export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Retrieve the calibrated pool for a given difficulty and number of picks.
 * Dynamically scales multipliers when a custom houseEdge is provided.
 */
export function getBarsPool(
  difficulty: BarsDifficulty,
  pickCount: number = 5,
  houseEdge: number = HOUSE_EDGE,
): { value: number; weight: number }[] {
  const safePicks = Math.min(Math.max(MIN_PICKS, pickCount), MAX_PICKS);
  const basePool =
    DIFFICULTY_POOLS_BY_PICK[difficulty]?.[safePicks] ??
    DIFFICULTY_POOLS_BY_PICK[difficulty]?.[5] ??
    DIFFICULTY_CONFIG[difficulty].pool;

  const rtp = 1 - houseEdge;
  const scale = rtp / (1 - HOUSE_EDGE);

  if (Math.abs(scale - 1.0) < 1e-6) {
    return basePool;
  }

  return basePool.map((item) => ({
    value: item.value === 0 ? 0 : round2(item.value * scale),
    weight: item.weight,
  }));
}

/**
 * Generate 30 multiplier values for the 5x6 grid using PRNG `random()`,
 * calibrated to the chosen difficulty, pick count, and dynamic houseEdge / RTP.
 */
export function generateBarsBoard(
  random: () => number,
  difficulty: BarsDifficulty,
  pickCount: number = 5,
  houseEdge: number = HOUSE_EDGE,
): number[] {
  const pool = getBarsPool(difficulty, pickCount, houseEdge);
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);

  const pickOne = (): number => {
    let r = random() * totalWeight;
    for (const item of pool) {
      if (r < item.weight) {
        return item.value;
      }
      r -= item.weight;
    }
    return pool[0]?.value ?? 0;
  };

  const board: number[] = [];
  for (let i = 0; i < TOTAL_BARS; i++) {
    board.push(pickOne());
  }
  return board;
}

/**
 * Evaluate a round of Bars based on selected indices
 */
export function evaluateBars(
  board: number[],
  selectedIndices: number[],
  bet: number,
  difficulty: BarsDifficulty,
  houseEdge: number = HOUSE_EDGE,
): BarsResult {
  const safeIndices = selectedIndices.slice(0, MAX_PICKS);
  const revealedMultipliers = safeIndices.map((idx) => board[idx] ?? 0);

  // Total win multiplier is the sum of revealed multipliers on chosen bars
  const totalMultiplier = round2(
    revealedMultipliers.reduce((acc, m) => acc + m, 0),
  );
  const payout = round2(bet * totalMultiplier);

  return {
    payout,
    multiplier: totalMultiplier,
    outcome: totalMultiplier >= 1.0 ? 'win' : 'loss',
    selectedIndices: safeIndices,
    revealedMultipliers,
    allMultipliers: board,
    difficulty,
    houseEdge,
  };
}

/**
 * Quick random pick of N unique tiles between 0 and 29
 */
export function randomPickBars(count = 5): number[] {
  const total = Math.min(Math.max(MIN_PICKS, count), MAX_PICKS);
  const indices = Array.from({ length: TOTAL_BARS }, (_, i) => i);
  // Fisher-Yates shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = indices[i]!;
    indices[i] = indices[j]!;
    indices[j] = temp;
  }
  return indices.slice(0, total).sort((a, b) => a - b);
}
