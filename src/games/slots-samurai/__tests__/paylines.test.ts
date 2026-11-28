import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { PAYLINES, lineCells, lineSymbols, validatePaylines } from '../engine/paylines';
import type { SymbolId } from '../engine/symbols';
import { evaluateLines } from '../engine/winCalculator';
import { DEAD_GRID } from './helpers';

/** DEAD_GRID with `symbol` written over every cell of `line`. */
function gridAlong(line: readonly number[], symbol: SymbolId) {
  return DEAD_GRID.map((column, reel) => column.map((s, row) => (line[reel] === row ? symbol : s)));
}

describe('paylines', () => {
  it('defines exactly 40 valid, unique paylines', () => {
    expect(PAYLINES).toHaveLength(40);
    expect(SLOT_CONFIG.paylines).toHaveLength(40);
    expect(validatePaylines(PAYLINES, 5, 3)).toEqual([]);
  });

  it('reports malformed and duplicate lines', () => {
    const problems = validatePaylines([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 3, 0, 0, 0]], 5, 3);
    expect(problems.some((p) => p.includes('duplicates'))).toBe(true);
    expect(problems.some((p) => p.includes('row 3'))).toBe(true);
  });

  it('reads the symbols and cells under a line, left to right', () => {
    const line = PAYLINES[3]!; // V shape 0,1,2,1,0
    expect(lineCells(line)).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 1],
      [4, 0],
    ]);
    expect(lineSymbols(DEAD_GRID, line)).toEqual(['A', 'J', 'K', 'Q', 'J']);
  });

  it('the dead grid pays nothing on any line', () => {
    expect(evaluateLines(DEAD_GRID, PAYLINES, SLOT_CONFIG.paytable)).toEqual([]);
  });

  describe.each(PAYLINES.map((line, i) => [i + 1, line] as const))('payline %i', (number, line) => {
    it('pays five Red Samurai along it, from reel 1', () => {
      const wins = evaluateLines(gridAlong(line, 'RED_SAMURAI'), PAYLINES, SLOT_CONFIG.paytable);
      const own = wins.find((w) => w.lineIndex === number - 1);
      expect(own).toBeDefined();
      expect(own).toMatchObject({ symbol: 'RED_SAMURAI', count: 5, pay: 1000 });
      expect(own!.cells).toEqual(lineCells(line));
      // Any other line that pays only crosses the same cells.
      const onLine = new Set(lineCells(line).map(([r, w]) => `${r}:${w}`));
      wins.forEach((w) => w.cells.forEach(([r, row]) => expect(onLine.has(`${r}:${row}`)).toBe(true)));
    });
  });
});
