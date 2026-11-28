import type { SymbolId } from './symbols';

/**
 * PaylineEngine: the 40 fixed paylines and how to read one off the grid.
 *
 * A payline is the row (0 = top, 1 = middle, 2 = bottom) it passes through on
 * each of the 5 reels, left to right.
 */
export type Payline = readonly [number, number, number, number, number];

/** [reel, row] of one cell. */
export type Cell = readonly [reel: number, row: number];

/** Reel-major grid: `grid[reel][row]`. */
export type Grid = readonly (readonly SymbolId[])[];

export const PAYLINES: readonly Payline[] = [
  [1, 1, 1, 1, 1], //  1
  [0, 0, 0, 0, 0], //  2
  [2, 2, 2, 2, 2], //  3
  [0, 1, 2, 1, 0], //  4
  [2, 1, 0, 1, 2], //  5
  [1, 0, 0, 0, 1], //  6
  [1, 2, 2, 2, 1], //  7
  [0, 0, 1, 2, 2], //  8
  [2, 2, 1, 0, 0], //  9
  [1, 2, 1, 0, 1], // 10
  [1, 0, 1, 2, 1], // 11
  [0, 1, 1, 1, 0], // 12
  [2, 1, 1, 1, 2], // 13
  [0, 1, 0, 1, 0], // 14
  [2, 1, 2, 1, 2], // 15
  [1, 1, 0, 1, 1], // 16
  [1, 1, 2, 1, 1], // 17
  [0, 0, 2, 0, 0], // 18
  [2, 2, 0, 2, 2], // 19
  [0, 2, 2, 2, 0], // 20
  [2, 0, 0, 0, 2], // 21
  [1, 2, 0, 2, 1], // 22
  [1, 0, 2, 0, 1], // 23
  [0, 2, 0, 2, 0], // 24
  [2, 0, 2, 0, 2], // 25
  [0, 0, 1, 0, 0], // 26
  [2, 2, 1, 2, 2], // 27
  [1, 0, 1, 0, 1], // 28
  [1, 2, 1, 2, 1], // 29
  [0, 1, 2, 2, 2], // 30
  [2, 1, 0, 0, 0], // 31
  [0, 0, 0, 1, 2], // 32
  [2, 2, 2, 1, 0], // 33
  [0, 2, 1, 2, 0], // 34
  [2, 0, 1, 0, 2], // 35
  [0, 0, 1, 1, 1], // 36
  [2, 2, 1, 1, 1], // 37
  [1, 1, 1, 0, 0], // 38
  [1, 1, 1, 2, 2], // 39
  [1, 2, 2, 1, 0], // 40
];

/** The cells a payline passes through, left to right. */
export function lineCells(line: Payline): Cell[] {
  return line.map((row, reel) => [reel, row] as const);
}

/** The symbols under a payline, left to right. */
export function lineSymbols(grid: Grid, line: Payline): SymbolId[] {
  return line.map((row, reel) => {
    const symbol = grid[reel]?.[row];
    if (symbol === undefined) throw new RangeError(`Payline leaves the grid at reel ${reel}, row ${row}`);
    return symbol;
  });
}

/**
 * Checks a payline set: every line spans every reel, stays inside the rows and
 * is unique. Returns the problems found (empty when valid).
 */
export function validatePaylines(lines: readonly Payline[], reels: number, rows: number): string[] {
  const problems: string[] = [];
  const seen = new Map<string, number>();
  lines.forEach((line, i) => {
    if (line.length !== reels) problems.push(`Line ${i + 1} has ${line.length} positions, expected ${reels}`);
    line.forEach((row, reel) => {
      if (!Number.isInteger(row) || row < 0 || row >= rows) {
        problems.push(`Line ${i + 1} has row ${row} on reel ${reel + 1}`);
      }
    });
    const key = line.join('');
    const dup = seen.get(key);
    if (dup !== undefined) problems.push(`Line ${i + 1} duplicates line ${dup + 1}`);
    else seen.set(key, i);
  });
  return problems;
}
