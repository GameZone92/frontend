/**
 * SymbolManager: every symbol on the reels, its tier and the rules that hang
 * off it (what pays, what a Wild may stand in for, what only triggers Free Spins).
 */

export const SYMBOL_IDS = [
  'RED_SAMURAI',
  'BLUE_SAMURAI',
  'KATANA',
  'DRAGON',
  'MASK',
  'A',
  'K',
  'Q',
  'J',
  'TEN',
  'WILD',
  'SCATTER',
] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];

export type SymbolTier = 'high' | 'low' | 'special';

export interface SymbolDef {
  id: SymbolId;
  name: string;
  tier: SymbolTier;
  /** One-line description for the paytable. */
  blurb: string;
}

export const SYMBOLS: Readonly<Record<SymbolId, SymbolDef>> = {
  RED_SAMURAI: { id: 'RED_SAMURAI', name: 'Red Samurai', tier: 'high', blurb: 'The crimson warlord. Highest-paying symbol.' },
  BLUE_SAMURAI: { id: 'BLUE_SAMURAI', name: 'Blue Samurai', tier: 'high', blurb: 'The moonlit ronin.' },
  KATANA: { id: 'KATANA', name: 'Golden Katana', tier: 'high', blurb: 'A blade forged in gold.' },
  DRAGON: { id: 'DRAGON', name: 'Japanese Dragon', tier: 'high', blurb: 'Guardian of the temple.' },
  MASK: { id: 'MASK', name: 'Golden Mask', tier: 'high', blurb: 'The oni mask of the shogun.' },
  A: { id: 'A', name: 'A', tier: 'low', blurb: 'Royal ace.' },
  K: { id: 'K', name: 'K', tier: 'low', blurb: 'Royal king.' },
  Q: { id: 'Q', name: 'Q', tier: 'low', blurb: 'Royal queen.' },
  J: { id: 'J', name: 'J', tier: 'low', blurb: 'Royal jack.' },
  TEN: { id: 'TEN', name: '10', tier: 'low', blurb: 'Royal ten.' },
  WILD: {
    id: 'WILD',
    name: 'Wild',
    tier: 'special',
    blurb: 'Substitutes for every paying symbol. Never for the Scatter.',
  },
  SCATTER: {
    id: 'SCATTER',
    name: 'Scatter',
    tier: 'special',
    blurb: 'Lands on reels 2, 3 and 4. Three of them award 10 Free Spins.',
  },
};

/** Symbols that pay on a line, from the highest to the lowest. */
export const HIGH_SYMBOLS: readonly SymbolId[] = ['RED_SAMURAI', 'BLUE_SAMURAI', 'KATANA', 'DRAGON', 'MASK'];
export const LOW_SYMBOLS: readonly SymbolId[] = ['A', 'K', 'Q', 'J', 'TEN'];
export const PAYING_SYMBOLS: readonly SymbolId[] = [...HIGH_SYMBOLS, ...LOW_SYMBOLS];

export const isWild = (s: SymbolId): boolean => s === 'WILD';
export const isScatter = (s: SymbolId): boolean => s === 'SCATTER';
/** A regular paying symbol (not Wild or Scatter). */
export const isPaying = (s: SymbolId): boolean => SYMBOLS[s].tier !== 'special';
export const isSymbolId = (v: unknown): v is SymbolId =>
  typeof v === 'string' && (SYMBOL_IDS as readonly string[]).includes(v);

export const symbolName = (s: SymbolId): string => SYMBOLS[s].name;
