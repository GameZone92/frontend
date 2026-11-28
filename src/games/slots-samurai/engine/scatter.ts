import type { Cell, Grid } from './paylines';
import { isScatter } from './symbols';

/**
 * ScatterEngine: Scatters pay no line. They count only on the qualifying reels
 * (reels 2, 3 and 4), anywhere in view; one on each of the three qualifying
 * reels triggers Free Spins (or retriggers them during Free Spins).
 */
export interface ScatterConfig {
  /** 0-based reels where a Scatter counts. */
  reels: readonly number[];
  /** Qualifying Scatters needed to trigger. */
  required: number;
}

export interface ScatterResult {
  /** Qualifying Scatters in view. */
  count: number;
  cells: Cell[];
  triggered: boolean;
}

export function detectScatters(grid: Grid, config: ScatterConfig): ScatterResult {
  const cells: Cell[] = [];
  config.reels.forEach((reel) => {
    grid[reel]?.forEach((symbol, row) => {
      if (isScatter(symbol)) cells.push([reel, row]);
    });
  });
  return { count: cells.length, cells, triggered: cells.length >= config.required };
}

/**
 * Scatters already landed on the reels that stopped before `reel` (0-based),
 * used to build anticipation: when every earlier qualifying reel holds a
 * Scatter, the next qualifying reel spins longer.
 */
export function scattersBefore(grid: Grid, config: ScatterConfig, reel: number): number {
  return config.reels.filter((r) => r < reel && grid[r]!.some(isScatter)).length;
}
