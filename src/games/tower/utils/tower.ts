import type { TowerDifficulty, TowerRow } from '../types';

export const TOTAL_ROWS = 9;
const HOUSE_EDGE = 0.04;

export interface TowerDifficultyPreset {
  id: TowerDifficulty;
  label: string;
  tilesPerRow: number;
  minesPerRow: number;
  hint: string;
}

export const DIFFICULTY_PRESETS: TowerDifficultyPreset[] = [
  {
    id: 'easy',
    label: 'Easy',
    tilesPerRow: 4,
    minesPerRow: 1,
    hint: '3 in 4 safe',
  },
  {
    id: 'medium',
    label: 'Medium',
    tilesPerRow: 3,
    minesPerRow: 1,
    hint: '2 in 3 safe',
  },
  {
    id: 'hard',
    label: 'Hard',
    tilesPerRow: 2,
    minesPerRow: 1,
    hint: '1 in 2 safe',
  },
  {
    id: 'master',
    label: 'Master',
    tilesPerRow: 3,
    minesPerRow: 2,
    hint: '1 in 3 safe',
  },
];

const PRESET_MAP = new Map(DIFFICULTY_PRESETS.map((p) => [p.id, p]));

export function presetFor(diff: TowerDifficulty | string): TowerDifficultyPreset {
  const norm = String(diff ?? 'medium').trim().toLowerCase() as TowerDifficulty;
  return PRESET_MAP.get(norm) ?? PRESET_MAP.get('medium')!;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function safeChance(diff: TowerDifficulty): number {
  const p = presetFor(diff);
  return (p.tilesPerRow - p.minesPerRow) / p.tilesPerRow;
}

export function stepMultiplier(diff: TowerDifficulty): number {
  return round2((1 - HOUSE_EDGE) / safeChance(diff));
}

export function multiplierForRows(
  diff: TowerDifficulty,
  rowsCleared: number,
): number {
  if (rowsCleared <= 0) return 1;
  const step = (1 - HOUSE_EDGE) / safeChance(diff);
  return round2(Math.pow(step, rowsCleared));
}

export function maxMultiplier(diff: TowerDifficulty): number {
  return multiplierForRows(diff, TOTAL_ROWS);
}

function shuffle<T>(arr: T[], random: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/** Mine layout of every row. `random` is the round's seeded float source (see core/fair). */
export function generateTower(diff: TowerDifficulty, random: () => number = Math.random): TowerRow[] {
  const p = presetFor(diff);
  const rows: TowerRow[] = [];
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

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 3) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
