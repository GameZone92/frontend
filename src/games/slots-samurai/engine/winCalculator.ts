import { lineCells, lineSymbols, type Cell, type Grid, type Payline } from './paylines';
import { isWild, type SymbolId } from './symbols';
import { canSubstitute, leadingWildCount, matchesLineSymbol } from './wild';

/** Pay of 3, 4 and 5 of a kind, in multiples of the line bet. */
export interface PayRow {
  3: number;
  4: number;
  5: number;
}

export type Paytable = Readonly<Partial<Record<SymbolId, PayRow>>>;

/** The best way a line pays. */
export interface LineMatch {
  symbol: SymbolId;
  count: 3 | 4 | 5;
  /** Multiples of the line bet. */
  pay: number;
}

export interface LineWin extends LineMatch {
  /** 0-based index into the payline set. */
  lineIndex: number;
  /** The matching cells, left to right. */
  cells: Cell[];
  /** The Wilds among them (they glow when they complete a win). */
  wildCells: Cell[];
}

export function payFor(paytable: Paytable, symbol: SymbolId, count: number): number {
  if (count !== 3 && count !== 4 && count !== 5) return 0;
  return paytable[symbol]?.[count] ?? 0;
}

/**
 * WinCalculator for one line, read left to right from reel 1. Only 3, 4 and 5
 * of a kind pay. Wilds follow the rules in `wild.ts`: the line pays as the
 * first regular symbol (with Wilds standing in for it) or as its leading Wilds,
 * whichever pays more.
 */
export function evaluateLine(symbols: readonly SymbolId[], paytable: Paytable): LineMatch | null {
  const n = symbols.length;
  const wilds = leadingWildCount(symbols);
  let best: LineMatch | null = null;

  const consider = (symbol: SymbolId, count: number) => {
    const pay = payFor(paytable, symbol, count);
    if (pay <= 0) return;
    // Higher pay wins; on a tie the regular symbol is preferred (it shows what was matched).
    if (!best || pay > best.pay || (pay === best.pay && isWild(best.symbol) && !isWild(symbol))) {
      best = { symbol, count: count as 3 | 4 | 5, pay };
    }
  };

  if (wilds < n) {
    const target = symbols[wilds]!;
    if (canSubstitute(target)) {
      let count = wilds;
      while (count < n && matchesLineSymbol(symbols[count]!, target)) count++;
      consider(target, count);
    }
  }
  if (wilds >= 3) consider('WILD', wilds);
  return best;
}

/** Every winning payline of a grid (lines that pay nothing are left out). */
export function evaluateLines(grid: Grid, paylines: readonly Payline[], paytable: Paytable): LineWin[] {
  const wins: LineWin[] = [];
  paylines.forEach((line, lineIndex) => {
    const match = evaluateLine(lineSymbols(grid, line), paytable);
    if (!match) return;
    const cells = lineCells(line).slice(0, match.count);
    wins.push({
      ...match,
      lineIndex,
      cells,
      wildCells: cells.filter(([reel, row]) => isWild(grid[reel]![row]!)),
    });
  });
  return wins;
}

/** Sum of the pays of a set of line wins (multiples of the line bet). */
export function totalLinePay(wins: readonly LineWin[]): number {
  return wins.reduce((sum, w) => sum + w.pay, 0);
}

/** Unique cells across a set of line wins, as `reel:row` keys. */
export function winningCellKeys(wins: readonly LineWin[]): Set<string> {
  const keys = new Set<string>();
  wins.forEach((w) => w.cells.forEach(([reel, row]) => keys.add(`${reel}:${row}`)));
  return keys;
}
