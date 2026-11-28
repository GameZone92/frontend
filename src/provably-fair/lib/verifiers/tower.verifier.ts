import type { VerifierContext } from './types';

export interface TowerFairResult {
  game: 'tower';
  trapLayout: number[][];
}

export function verifyTower({ random, params, seeds }: VerifierContext): TowerFairResult {
  const difficulty = (
    (params as any)?.difficulty ||
    (seeds as any).options?.difficulty ||
    (seeds as any).difficulty ||
    'medium'
  ).toLowerCase();

  const configs: Record<string, { totalTiles: number; trapTiles: number }> = {
    easy: { totalTiles: 4, trapTiles: 1 },
    medium: { totalTiles: 3, trapTiles: 1 },
    hard: { totalTiles: 2, trapTiles: 1 },
    expert: { totalTiles: 3, trapTiles: 2 },
    master: { totalTiles: 3, trapTiles: 2 },
  };

  const cfg = configs[difficulty] ?? configs.easy;
  const rows = 9;
  const tilesPerRow = cfg.totalTiles;
  const trapTiles = cfg.trapTiles;
  const trapLayout: number[][] = [];

  for (let r = 0; r < rows; r++) {
    const tiles = Array.from({ length: tilesPerRow }, (_, i) => i);
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
    }
    trapLayout.push(tiles.slice(0, trapTiles).sort((a, b) => a - b));
  }

  return {
    game: 'tower',
    trapLayout,
  };
}
