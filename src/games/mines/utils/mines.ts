export const GRID_SIZE = 25;
export const MIN_MINES = 1;
export const MAX_MINES = 24;

const HOUSE_EDGE = 0.075;

export interface DifficultyPreset {
  id: 'easy' | 'medium' | 'hard' | 'extreme';
  label: string;
  mines: number;
  hint: string;
}

export const DIFFICULTY_PRESETS: DifficultyPreset[] = [
  { id: 'easy', label: 'Easy', mines: 3, hint: '3 mines' },
  { id: 'medium', label: 'Medium', mines: 5, hint: '5 mines' },
  { id: 'hard', label: 'Hard', mines: 10, hint: '10 mines' },
  { id: 'extreme', label: 'Extreme', mines: 20, hint: '20 mines' },
];

export function computeMultiplier(picks: number, mines: number): number {
  if (picks <= 0) return 1;
  const safe = GRID_SIZE - mines;
  if (picks > safe) return 0;
  let mult = 1;
  for (let i = 0; i < picks; i += 1) {
    mult *= (GRID_SIZE - i) / (safe - i);
  }
  return Math.round(mult * (1 - HOUSE_EDGE) * 10000) / 10000;
}

/**
 * Mine positions. `random` is the round's seeded float source (see core/fair):
 * each float picks one of the remaining cells, so `count` floats are consumed.
 */
export function generateMines(count: number, random: () => number = Math.random): number[] {
  const free = Array.from({ length: GRID_SIZE }, (_, i) => i);
  const mines: number[] = [];
  const n = Math.max(0, Math.min(GRID_SIZE, count));
  for (let i = 0; i < n; i += 1) {
    const idx = Math.floor(random() * free.length);
    mines.push(free.splice(idx, 1)[0]!);
  }
  return mines.sort((a, b) => a - b);
}

export function pickRandomUnrevealed(revealed: number[]): number | null {
  const taken = new Set(revealed);
  const candidates: number[] = [];
  for (let i = 0; i < GRID_SIZE; i += 1) {
    if (!taken.has(i)) candidates.push(i);
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2.5) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}

export function calculateMinesMultiplier(
    minesCount: number,
    revealedSafeTiles: number,
    houseEdge = HOUSE_EDGE
  ): number {
    if ( revealedSafeTiles === 0 ) {
      return 1;
    }

    let probability = 1;

    for ( let i = 0; i < revealedSafeTiles; i++ ) {
      probability *=
        ( GRID_SIZE - minesCount - i ) /
        ( GRID_SIZE - i );
    }

    const multiplier =
      ( 1 / probability ) * ( 1 - houseEdge );

    return Number( multiplier.toFixed( 6 ) );
  }

export function calculateNextMinesMultiplier(
    minesCount: number,
    revealedSafeTiles: number,
    houseEdge = HOUSE_EDGE
  ): number {
    return calculateMinesMultiplier(
      minesCount,
      revealedSafeTiles + 1,
      houseEdge
    );
  }
