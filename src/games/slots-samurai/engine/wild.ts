import { isPaying, isWild, type SymbolId } from './symbols';

/**
 * WildEngine: the substitution rules of the Wild.
 *
 * 1. A Wild stands in for every regular paying symbol (the five high symbols
 *    and A, K, Q, J, 10).
 * 2. A Wild never stands in for the Scatter, so it can never help trigger Free
 *    Spins.
 * 3. A line that starts with Wilds pays as the first regular symbol after them,
 *    or as Wilds in their own right (3, 4 or 5 Wilds have their own pay),
 *    whichever pays more.
 */
export const WILD_SYMBOL: SymbolId = 'WILD';

export const NEVER_SUBSTITUTED: readonly SymbolId[] = ['SCATTER'];

/** True when a Wild may stand in for `target`. */
export function canSubstitute(target: SymbolId): boolean {
  return isPaying(target);
}

/** True when `cell` counts as `lineSymbol` on a payline (itself, or a Wild standing in for it). */
export function matchesLineSymbol(cell: SymbolId, lineSymbol: SymbolId): boolean {
  if (cell === lineSymbol) return true;
  return isWild(cell) && canSubstitute(lineSymbol);
}

/** Number of Wilds at the start of a line. */
export function leadingWildCount(symbols: readonly SymbolId[]): number {
  let n = 0;
  while (n < symbols.length && isWild(symbols[n]!)) n++;
  return n;
}
