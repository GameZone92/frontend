import type { DifficultyConfig, SnakesDifficulty, SnakesTile } from '../types';

export const TOTAL_TILES = 12;
export const MAX_ROLLS = 5;
export const SNAKES_HOUSE_EDGE = 0.02; // Change here on frontend if you want to update house edge
export const MIN_BET = 1;
export const MAX_BET = 1000;

export const DIFFICULTY_CONFIGS: Record<SnakesDifficulty, DifficultyConfig> = {
  easy: {
    key: 'easy',
    label: 'Easy',
    snakeCount: 1,
    multiplierRange: [1.01, 2.0],
    color: '#10b981', // emerald
    badge: '1 Snake',
    description: 'Lowest risk, 1 snake at Sum 7',
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    snakeCount: 3,
    multiplierRange: [1.35, 3.5],
    color: '#3b82f6', // cyan
    badge: '3 Snakes',
    description: 'Balanced risk, 3 snakes around center sums',
  },
  hard: {
    key: 'hard',
    label: 'Hard',
    snakeCount: 5,
    multiplierRange: [2.5, 6.0],
    color: '#f59e0b', // amber
    badge: '5 Snakes',
    description: 'High volatility, 5 snakes covering center sums',
  },
  expert: {
    key: 'expert',
    label: 'Expert',
    snakeCount: 7,
    multiplierRange: [7.5, 12.0],
    color: '#ef4444', // red
    badge: '7 Snakes',
    description: 'Aggressive risk, 7 snakes on the board',
  },
  master: {
    key: 'master',
    label: 'Master',
    snakeCount: 9,
    multiplierRange: [35.0, 35.0],
    color: '#8b5cf6', // purple
    badge: '9 Snakes',
    description: 'Extreme danger, 9 snakes with 35.00x jackpot',
  },
};

/**
 * Number of ways out of 36 that 2 standard dice roll a given sum (2..12).
 * Sum 7 has 6 ways, Sum 6 & 8 have 5 ways, etc.
 */
export function getDiceWays(sum: number): number {
  if (sum < 2 || sum > 12) return 0;
  return 6 - Math.abs(sum - 7);
}

/**
 * Exact tile layout definitions for each difficulty.
 * Index 0 is START (play icon ▶).
 * Indices 1 to 11 correspond to Dice Sums 2 to 12.
 */
const DIFFICULTY_TILES_DATA: Record<
  SnakesDifficulty,
  Array<{ index: number; type: 'start' | 'multiplier' | 'snake'; multiplier: number; diceSum: number }>
> = {
  easy: [
    { index: 0, type: 'start', multiplier: 1.0, diceSum: 0 },
    { index: 1, type: 'multiplier', multiplier: 2.0, diceSum: 2 },
    { index: 2, type: 'multiplier', multiplier: 1.3, diceSum: 3 },
    { index: 3, type: 'multiplier', multiplier: 1.2, diceSum: 4 },
    { index: 4, type: 'multiplier', multiplier: 1.1, diceSum: 5 },
    { index: 5, type: 'multiplier', multiplier: 1.01, diceSum: 6 },
    { index: 6, type: 'snake', multiplier: 0.0, diceSum: 7 }, // The 1 Snake!
    { index: 7, type: 'multiplier', multiplier: 1.01, diceSum: 8 },
    { index: 8, type: 'multiplier', multiplier: 1.1, diceSum: 9 },
    { index: 9, type: 'multiplier', multiplier: 1.2, diceSum: 10 },
    { index: 10, type: 'multiplier', multiplier: 1.3, diceSum: 11 },
    { index: 11, type: 'multiplier', multiplier: 2.0, diceSum: 12 },
  ],
  medium: [
    { index: 0, type: 'start', multiplier: 1.0, diceSum: 0 },
    { index: 1, type: 'multiplier', multiplier: 3.5, diceSum: 2 },
    { index: 2, type: 'multiplier', multiplier: 2.2, diceSum: 3 },
    { index: 3, type: 'multiplier', multiplier: 1.7, diceSum: 4 },
    { index: 4, type: 'multiplier', multiplier: 1.35, diceSum: 5 },
    { index: 5, type: 'snake', multiplier: 0.0, diceSum: 6 }, // Snake 1
    { index: 6, type: 'snake', multiplier: 0.0, diceSum: 7 }, // Snake 2
    { index: 7, type: 'snake', multiplier: 0.0, diceSum: 8 }, // Snake 3
    { index: 8, type: 'multiplier', multiplier: 1.35, diceSum: 9 },
    { index: 9, type: 'multiplier', multiplier: 1.7, diceSum: 10 },
    { index: 10, type: 'multiplier', multiplier: 2.2, diceSum: 11 },
    { index: 11, type: 'multiplier', multiplier: 3.5, diceSum: 12 },
  ],
  hard: [
    { index: 0, type: 'start', multiplier: 1.0, diceSum: 0 },
    { index: 1, type: 'multiplier', multiplier: 6.0, diceSum: 2 },
    { index: 2, type: 'multiplier', multiplier: 3.8, diceSum: 3 },
    { index: 3, type: 'multiplier', multiplier: 2.5, diceSum: 4 },
    { index: 4, type: 'snake', multiplier: 0.0, diceSum: 5 }, // Snake 1
    { index: 5, type: 'snake', multiplier: 0.0, diceSum: 6 }, // Snake 2
    { index: 6, type: 'snake', multiplier: 0.0, diceSum: 7 }, // Snake 3
    { index: 7, type: 'snake', multiplier: 0.0, diceSum: 8 }, // Snake 4
    { index: 8, type: 'snake', multiplier: 0.0, diceSum: 9 }, // Snake 5
    { index: 9, type: 'multiplier', multiplier: 2.5, diceSum: 10 },
    { index: 10, type: 'multiplier', multiplier: 3.8, diceSum: 11 },
    { index: 11, type: 'multiplier', multiplier: 6.0, diceSum: 12 },
  ],
  expert: [
    { index: 0, type: 'start', multiplier: 1.0, diceSum: 0 },
    { index: 1, type: 'multiplier', multiplier: 12.0, diceSum: 2 },
    { index: 2, type: 'multiplier', multiplier: 7.5, diceSum: 3 },
    { index: 3, type: 'snake', multiplier: 0.0, diceSum: 4 }, // Snake 1
    { index: 4, type: 'snake', multiplier: 0.0, diceSum: 5 }, // Snake 2
    { index: 5, type: 'snake', multiplier: 0.0, diceSum: 6 }, // Snake 3
    { index: 6, type: 'snake', multiplier: 0.0, diceSum: 7 }, // Snake 4
    { index: 7, type: 'snake', multiplier: 0.0, diceSum: 8 }, // Snake 5
    { index: 8, type: 'snake', multiplier: 0.0, diceSum: 9 }, // Snake 6
    { index: 9, type: 'snake', multiplier: 0.0, diceSum: 10 }, // Snake 7
    { index: 10, type: 'multiplier', multiplier: 7.5, diceSum: 11 },
    { index: 11, type: 'multiplier', multiplier: 12.0, diceSum: 12 },
  ],
  master: [
    { index: 0, type: 'start', multiplier: 1.0, diceSum: 0 },
    { index: 1, type: 'multiplier', multiplier: 35.0, diceSum: 2 },
    { index: 2, type: 'snake', multiplier: 0.0, diceSum: 3 }, // Snake 1
    { index: 3, type: 'snake', multiplier: 0.0, diceSum: 4 }, // Snake 2
    { index: 4, type: 'snake', multiplier: 0.0, diceSum: 5 }, // Snake 3
    { index: 5, type: 'snake', multiplier: 0.0, diceSum: 6 }, // Snake 4
    { index: 6, type: 'snake', multiplier: 0.0, diceSum: 7 }, // Snake 5
    { index: 7, type: 'snake', multiplier: 0.0, diceSum: 8 }, // Snake 6
    { index: 8, type: 'snake', multiplier: 0.0, diceSum: 9 }, // Snake 7
    { index: 9, type: 'snake', multiplier: 0.0, diceSum: 10 }, // Snake 8
    { index: 10, type: 'snake', multiplier: 0.0, diceSum: 11 }, // Snake 9
    { index: 11, type: 'multiplier', multiplier: 35.0, diceSum: 12 },
  ],
};


// Base template tiles were calibrated at 98% RTP (0.02 base house edge)
const BASE_TEMPLATE_HOUSE_EDGE = 0.02;
const BASE_TEMPLATE_RTP = 1 - BASE_TEMPLATE_HOUSE_EDGE; // 0.98

// Helper: Dynamically scale multiplier based on configured SNAKES_HOUSE_EDGE
const scaleMultiplier = (base: number): number => {
  if (base <= 0) return 0;
  if (base === 1.0) return 1.0;
  
  const currentRtp = 1 - SNAKES_HOUSE_EDGE;
  const scalingFactor = currentRtp / BASE_TEMPLATE_RTP;
  
  return Math.max(1.01, Math.round(base * scalingFactor * 100) / 100);
};

export function getDifficultyConfig(d: SnakesDifficulty): DifficultyConfig {
  return DIFFICULTY_CONFIGS[d];
}

/**
 * Generate 12 tiles for a given difficulty.
 * Multipliers automatically scale based on SNAKES_HOUSE_EDGE.
 */
export function generateSnakesBoard(
  difficulty: SnakesDifficulty,
): { tiles: SnakesTile[]; snakePositions: number[] } {
  const template = DIFFICULTY_TILES_DATA[difficulty];
  const snakePositions: number[] = [];

  const tiles: SnakesTile[] = template.map((item) => {
    if (item.type === 'snake') {
      snakePositions.push(item.index);
    }
    const scaledMult = item.type === 'multiplier' ? scaleMultiplier(item.multiplier) : item.multiplier;
    return {
      index: item.index,
      type: item.type,
      multiplier: scaledMult,
      diceSum: item.diceSum,
      chanceWays: getDiceWays(item.diceSum),
      revealed: true, // Always visible per Stake's UI!
      hitCount: 0,
    };
  });

  return { tiles, snakePositions };
}

/**
 * Roll two dice with 1..6 values.
 */
export function rollTwoDice(random: () => number = Math.random): [number, number] {
  const d1 = Math.floor(random() * 6) + 1;
  const d2 = Math.floor(random() * 6) + 1;
  return [d1, d2];
}

/**
 * Compute the path of indices the token travels across from START (tile 0)
 * to target tile for a given diceSum (2..12).
 * Target tile is (diceSum - 1).
 */
export function getStepPath(diceSum: number): number[] {
  const targetIndex = Math.max(1, Math.min(TOTAL_TILES - 1, diceSum - 1));
  const path: number[] = [];
  for (let i = 1; i <= targetIndex; i++) {
    path.push(i);
  }
  return path;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
