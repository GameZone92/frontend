import type { KenoRisk } from '../types';

export const TOTAL_NUMBERS = 40;
export const DRAW_COUNT = 10;
export const MIN_PICKS = 1;
export const MAX_PICKS = 10;

const PAYOUT_TABLES: Record<KenoRisk, Record<number, number[]>> = {
  low: {
    1: [0.7, 1.85],
    2: [0, 2, 3.8],
    3: [0, 1.1, 1.38, 26],
    4: [0, 0, 2.2, 7.9, 90],
    5: [0, 0, 1.5, 4.2, 13, 300],
    6: [0, 0, 1.1, 2, 6.2, 100, 700],
    7: [0, 0, 1.1, 1.6, 3.5, 15, 178, 1600],
    8: [0, 0, 1.1, 1.5, 2, 5.5, 39, 100, 4700],
    9: [0, 0, 1.1, 1.3, 1.7, 2.5, 7.5, 50, 250, 10000],
    10: [0, 0, 1.1, 1.2, 1.3, 1.8, 3.5, 13, 50, 250, 10000],
  },
  medium: {
    1: [0.4, 2.75],
    2: [0, 1.8, 5.1],
    3: [0, 0, 2.8, 50],
    4: [0, 0, 1.7, 10, 100],
    5: [0, 0, 1.4, 4, 14, 390],
    6: [0, 0, 0, 3, 9, 180, 710],
    7: [0, 0, 0, 2, 7, 30, 400, 800],
    8: [0, 0, 0, 2, 4, 11, 67, 400, 4700],
    9: [0, 0, 0, 2, 2.5, 5, 15, 100, 1000, 10000],
    10: [0, 0, 0, 1.6, 2, 4, 7, 26, 100, 500, 10000],
  },
  high: {
    1: [0, 3.96],
    2: [0, 0, 17.1],
    3: [0, 0, 0, 81.5],
    4: [0, 0, 0, 10, 259],
    5: [0, 0, 0, 4.5, 48, 450],
    6: [0, 0, 0, 0, 11, 350, 710],
    7: [0, 0, 0, 0, 7, 90, 400, 800],
    8: [0, 0, 0, 0, 0, 20, 270, 600, 900],
    9: [0, 0, 0, 0, 0, 4, 11, 56, 500, 1000],
    10: [0, 0, 0, 0, 0, 3.5, 8, 13, 63, 500, 10000],
  },
};

/** The 10 drawn numbers. `random` is the round's seeded float source (see core/fair). */
export function generateDraw(random: () => number = Math.random): number[] {
  const all = Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1);
  for (let i = 0; i < DRAW_COUNT; i += 1) {
    const j = i + Math.floor(random() * (all.length - i));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all.slice(0, DRAW_COUNT).sort((a, b) => a - b);
}

export function countHits(picks: number[], drawn: number[]): number {
  if (picks.length === 0) return 0;
  const drawnSet = new Set(drawn);
  let hits = 0;
  for (const p of picks) if (drawnSet.has(p)) hits += 1;
  return hits;
}

export function payoutMultiplier(
  risk: KenoRisk,
  picksCount: number,
  hits: number,
): number {
  if (picksCount < MIN_PICKS || picksCount > MAX_PICKS) return 0;
  const row = PAYOUT_TABLES[risk][picksCount];
  if (!row) return 0;
  return row[hits] ?? 0;
}

export function multipliersFor(risk: KenoRisk, picksCount: number): number[] {
  if (picksCount < MIN_PICKS || picksCount > MAX_PICKS) return [];
  return PAYOUT_TABLES[risk][picksCount] ?? [];
}

export function maxMultiplier(risk: KenoRisk, picksCount: number): number {
  const table = multipliersFor(risk, picksCount);
  return table.length > 0 ? Math.max(...table) : 0;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 3) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
