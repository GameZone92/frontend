import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { PAYLINES } from '../engine/paylines';
import { PAYING_SYMBOLS, type SymbolId } from '../engine/symbols';
import { canSubstitute, leadingWildCount, matchesLineSymbol } from '../engine/wild';
import { evaluateLine, evaluateLines } from '../engine/winCalculator';
import { grid } from './helpers';

const PAY = SLOT_CONFIG.paytable;
const line = (...s: SymbolId[]) => evaluateLine(s, PAY);

describe('Wild substitution', () => {
  it('stands in for every regular paying symbol', () => {
    PAYING_SYMBOLS.forEach((s) => {
      expect(canSubstitute(s)).toBe(true);
      expect(matchesLineSymbol('WILD', s)).toBe(true);
    });
  });

  it('never stands in for the Scatter', () => {
    expect(canSubstitute('SCATTER')).toBe(false);
    expect(matchesLineSymbol('WILD', 'SCATTER')).toBe(false);
  });

  it('completes a win in the middle of a line', () => {
    expect(line('DRAGON', 'WILD', 'DRAGON', 'A', 'K')).toMatchObject({ symbol: 'DRAGON', count: 3, pay: 20 });
    expect(line('A', 'WILD', 'WILD', 'WILD', 'A')).toMatchObject({ symbol: 'A', count: 5, pay: 125 });
  });

  it('lets leading Wilds pay as the first regular symbol after them', () => {
    expect(line('WILD', 'WILD', 'KATANA', 'KATANA', 'A')).toMatchObject({ symbol: 'KATANA', count: 4, pay: 100 });
  });

  it('pays Wilds in their own right when that pays more', () => {
    // Four Wilds (250) beat the five 10s they would otherwise make (50).
    expect(line('WILD', 'WILD', 'WILD', 'WILD', 'TEN')).toMatchObject({ symbol: 'WILD', count: 4, pay: 250 });
    expect(line('WILD', 'WILD', 'WILD', 'WILD', 'WILD')).toMatchObject({ symbol: 'WILD', count: 5, pay: 2500 });
  });

  it('prefers the regular symbol when it pays more than the Wilds', () => {
    // 3 Wilds pay 50; five Red Samurai pay 1000.
    expect(line('WILD', 'WILD', 'WILD', 'RED_SAMURAI', 'RED_SAMURAI')).toMatchObject({ symbol: 'RED_SAMURAI', count: 5, pay: 1000 });
  });

  it('cannot help a Scatter line', () => {
    expect(line('WILD', 'WILD', 'SCATTER', 'SCATTER', 'SCATTER')).toBeNull();
    expect(line('SCATTER', 'WILD', 'WILD', 'A', 'A')).toBeNull();
    // Wilds followed by a Scatter still pay as Wilds if there are enough of them.
    expect(line('WILD', 'WILD', 'WILD', 'SCATTER', 'A')).toMatchObject({ symbol: 'WILD', count: 3, pay: 50 });
  });

  it('counts leading Wilds', () => {
    expect(leadingWildCount(['WILD', 'WILD', 'A', 'WILD', 'A'])).toBe(2);
    expect(leadingWildCount(['A', 'WILD', 'WILD', 'WILD', 'WILD'])).toBe(0);
  });

  it('marks the Wilds that took part in a win (they glow)', () => {
    const g = grid('Q W M A T', 'M T W K Q', 'J K A W J');
    const wins = evaluateLines(g, PAYLINES, PAY);
    const middle = wins.find((w) => w.lineIndex === 0)!;
    // middle row: M T W K Q → no; top row: Q W M → no; line 4 (0,1,2,1,0): Q T A → no.
    // line 12 (0,1,1,1,0): Q T W K → no. Line 6 (1,0,0,0,1): M W M A → MASK x3 with one Wild.
    expect(middle).toBeUndefined();
    const v = wins.find((w) => w.lineIndex === 5)!;
    expect(v).toMatchObject({ symbol: 'MASK', count: 3, pay: 15 });
    expect(v.wildCells).toEqual([[1, 0]]);
  });
});
