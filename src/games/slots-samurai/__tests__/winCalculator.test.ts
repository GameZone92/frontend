import { describe, expect, it } from 'vitest';
import { SLOT_CONFIG } from '../engine/config';
import { PAYLINES } from '../engine/paylines';
import { SlotEngine } from '../engine/slotEngine';
import type { SymbolId } from '../engine/symbols';
import { evaluateLine, evaluateLines, payFor, totalLinePay } from '../engine/winCalculator';
import { grid } from './helpers';

const PAY = SLOT_CONFIG.paytable;
const line = (...s: SymbolId[]) => evaluateLine(s, PAY);

describe('3, 4 and 5 symbol wins', () => {
  it.each([
    ['RED_SAMURAI', 50, 250, 1000],
    ['BLUE_SAMURAI', 30, 150, 600],
    ['KATANA', 25, 100, 400],
    ['DRAGON', 20, 75, 300],
    ['MASK', 15, 50, 200],
    ['A', 10, 30, 125],
    ['K', 8, 25, 100],
    ['Q', 6, 20, 75],
    ['J', 5, 15, 60],
    ['TEN', 5, 15, 50],
  ] as const)('%s pays %i / %i / %i', (symbol, three, four, five) => {
    const other: SymbolId = symbol === 'A' ? 'K' : 'A';
    expect(line(symbol, symbol, symbol, other, other)).toMatchObject({ symbol, count: 3, pay: three });
    expect(line(symbol, symbol, symbol, symbol, other)).toMatchObject({ symbol, count: 4, pay: four });
    expect(line(symbol, symbol, symbol, symbol, symbol)).toMatchObject({ symbol, count: 5, pay: five });
  });

  it('pays nothing for two of a kind', () => {
    expect(line('RED_SAMURAI', 'RED_SAMURAI', 'A', 'K', 'Q')).toBeNull();
  });

  it('only counts matches that start on reel 1', () => {
    expect(line('A', 'RED_SAMURAI', 'RED_SAMURAI', 'RED_SAMURAI', 'RED_SAMURAI')).toBeNull();
  });

  it('stops counting at the first symbol that breaks the run', () => {
    expect(line('MASK', 'MASK', 'MASK', 'A', 'MASK')).toMatchObject({ count: 3, pay: 15 });
  });

  it('never pays Scatters on a line', () => {
    expect(line('SCATTER', 'SCATTER', 'SCATTER', 'SCATTER', 'SCATTER')).toBeNull();
  });

  it('payFor only knows 3, 4 and 5', () => {
    expect(payFor(PAY, 'A', 2)).toBe(0);
    expect(payFor(PAY, 'A', 6)).toBe(0);
    expect(payFor(PAY, 'SCATTER', 3)).toBe(0);
  });
});

describe('multiple simultaneous wins', () => {
  const g = grid('R R R A Q', 'K K K K T', 'Q J T J A');

  it('finds every winning line of one grid', () => {
    const wins = evaluateLines(g, PAYLINES, PAY);
    expect(wins.map((w) => w.lineIndex).sort((a, b) => a - b)).toEqual([0, 1, 31, 37, 38]);
    expect(wins.find((w) => w.lineIndex === 0)).toMatchObject({ symbol: 'K', count: 4, pay: 25 });
    expect(wins.find((w) => w.lineIndex === 1)).toMatchObject({ symbol: 'RED_SAMURAI', count: 3, pay: 50 });
    expect(wins.find((w) => w.lineIndex === 31)).toMatchObject({ symbol: 'RED_SAMURAI', count: 3, pay: 50 });
    expect(wins.find((w) => w.lineIndex === 37)).toMatchObject({ symbol: 'K', count: 3, pay: 8 });
    expect(wins.find((w) => w.lineIndex === 38)).toMatchObject({ symbol: 'K', count: 3, pay: 8 });
    expect(totalLinePay(wins)).toBe(141);
  });

  it('pays the sum of every line at the selected bet', () => {
    const engine = new SlotEngine(SLOT_CONFIG);
    const outcome = engine.evaluate(g, 'base');
    expect(outcome.linePay).toBe(141);
    // $4.00 total bet = $0.10 a line → 141 × 0.10
    expect(engine.winAmount(4, outcome)).toBe(14.1);
    expect(outcome.winX).toBeCloseTo(141 / 40, 10);
  });

  it('doubles every line in Free Spins', () => {
    const engine = new SlotEngine(SLOT_CONFIG);
    const outcome = engine.evaluate(g, 'free');
    expect(outcome.winMultiplier).toBe(SLOT_CONFIG.freeSpins.winMultiplier);
    expect(engine.winAmount(4, outcome)).toBe(28.2);
  });
});
