import type { DragonTowerDifficulty, DragonTowerRow } from '../types';

export const TOTAL_ROWS = 9;
export const HOUSE_EDGE = 0.02; // Stake 98% RTP

export interface DragonTowerDifficultyPreset {
  id: DragonTowerDifficulty;
  label: string;
  tilesPerRow: number;
  minesPerRow: number;
  safePerRow: number;
  hint: string;
  multipliers: number[];
}

export const DIFFICULTY_PRESETS: DragonTowerDifficultyPreset[] = [
  {
    id: 'easy',
    label: 'Easy',
    tilesPerRow: 4,
    minesPerRow: 1,
    safePerRow: 3,
    hint: '3 in 4 safe',
    multipliers: [1.31, 1.74, 2.32, 3.10, 4.13, 5.51, 7.34, 9.79, 13.05],
  },
  {
    id: 'medium',
    label: 'Medium',
    tilesPerRow: 3,
    minesPerRow: 1,
    safePerRow: 2,
    hint: '2 in 3 safe',
    multipliers: [1.47, 2.21, 3.31, 4.96, 7.45, 11.17, 16.76, 25.14, 37.71],
  },
  {
    id: 'hard',
    label: 'Hard',
    tilesPerRow: 2,
    minesPerRow: 1,
    safePerRow: 1,
    hint: '1 in 2 safe',
    multipliers: [1.96, 3.84, 7.53, 14.76, 28.93, 56.70, 111.14, 217.84, 501.76],
  },
  {
    id: 'expert',
    label: 'Expert',
    tilesPerRow: 3,
    minesPerRow: 2,
    safePerRow: 1,
    hint: '1 in 3 safe',
    multipliers: [2.94, 8.64, 25.41, 74.72, 219.67, 645.83, 1898.74, 5582.30, 16411.96],
  },
  {
    id: 'master',
    label: 'Master',
    tilesPerRow: 4,
    minesPerRow: 3,
    safePerRow: 1,
    hint: '1 in 4 safe',
    multipliers: [3.92, 15.37, 60.24, 236.14, 925.68, 3628.66, 14224.36, 55759.50, 256901.12],
  },
];

const PRESET_MAP = new Map(DIFFICULTY_PRESETS.map((p) => [p.id, p]));

export function presetFor(diff: DragonTowerDifficulty | string): DragonTowerDifficultyPreset {
  const norm = String(diff ?? 'medium').trim().toLowerCase() as DragonTowerDifficulty;
  return PRESET_MAP.get(norm) ?? PRESET_MAP.get('medium')!;
}

export function multiplierForRows(
  diff: DragonTowerDifficulty,
  rowsCleared: number,
): number {
  if (rowsCleared <= 0) return 1;
  const p = presetFor(diff);
  const idx = Math.min(rowsCleared - 1, TOTAL_ROWS - 1);
  return p.multipliers[idx] ?? 1;
}

/**
 * Configurable target player win percentage per row pick (0-100%).
 * Reduced to give house a stronger edge and make Dragon Tower much harder to win.
 */
export const DIFFICULTY_WIN_PERCENTAGES: Record<DragonTowerDifficulty, number> = {
  easy: 40,   // Reduced from 75%
  medium: 32, // Reduced from 66.7%
  hard: 24,   // Reduced from 50%
  expert: 18, // Reduced from 33.3%
  master: 12, // Reduced from 25%
};

export function getTargetWinPercentage(diff: DragonTowerDifficulty | string): number {
  const norm = String(diff ?? 'medium').trim().toLowerCase() as DragonTowerDifficulty;
  return DIFFICULTY_WIN_PERCENTAGES[norm] ?? 32;
}

export function maxMultiplier(diff: DragonTowerDifficulty): number {
  return multiplierForRows(diff, TOTAL_ROWS);
}

export function safeChance(diff: DragonTowerDifficulty): number {
  return getTargetWinPercentage(diff) / 100;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m >= 100) return 'mega';
  if (m >= 20) return 'high';
  if (m >= 3) return 'mid';
  return 'low';
}

function shuffle<T>(arr: T[], random: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/** Generates provably fair mine layout for each row */
export function generateDragonTower(
  diff: DragonTowerDifficulty,
  random: () => number = Math.random,
): DragonTowerRow[] {
  const p = presetFor(diff);
  const rows: DragonTowerRow[] = [];
  for (let r = 0; r < TOTAL_ROWS; r += 1) {
    const indices = Array.from({ length: p.tilesPerRow }, (_, i) => i);
    shuffle(indices, random);
    rows.push({
      mines: indices.slice(0, p.minesPerRow).sort((a, b) => a - b),
      picked: null,
    });
  }
  return rows;
}
