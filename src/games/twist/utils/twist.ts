import type { TwistRingLevels, TwistSymbol } from '../types';
import { createFairRandom } from '../../core/fair/engine';

export const round2 = (val: number): number => Math.round(val * 100) / 100;
export const round4 = (val: number): number => Math.round(val * 10000) / 10000;

export const MIN_BET = 0.1;
export const MAX_BET = 10000;
export const DEFAULT_BET = 10;

export const BASE_RTP = 0.97;
export const BASE_HOUSE_EDGE = 0.03;

export const TWIST_RINGS = {
  emerald: {
    id: 'emerald' as const,
    name: 'Emerald',
    color: '#10b981',
    tiers: [1.6, 5.0, 10.5, 7.5] as const,
    labels: ['1.6X', '5.0X', '10.5X', '+7.5X'] as const,
  },
  amber: {
    id: 'amber' as const,
    name: 'Amber',
    color: '#f97316',
    tiers: [2.5, 8.0, 16.5, 28.5, 45.0, 21.0] as const,
    labels: ['2.5X', '8.0X', '16.5X', '28.5X', '45.0X', '+21.0X'] as const,
  },
  amethyst: {
    id: 'amethyst' as const,
    name: 'Amethyst',
    color: '#c084fc',
    tiers: [4.0, 13.0, 28.5, 53.0, 88.0, 137.5, 205.0, 500.0] as const,
    labels: ['4.0X', '13.0X', '28.5X', '53.0X', '88.0X', '137.5X', '205.0X', 'BONUS ?'] as const,
  },
} as const;

export const SYMBOL_WEIGHTS: Record<TwistSymbol, number> = {
  emerald: 29.0,
  amber: 16.0,
  amethyst: 5.0,
  neutral: 23.0,
  dark_gem: 27.0,
};

export const TOTAL_SYMBOL_WEIGHT = Object.values(SYMBOL_WEIGHTS).reduce(
  (sum, w) => sum + w,
  0
);

/**
 * Returns the exact multiplier of a single ring based on its currently reached checkpoint level.
 * In Stake / InOut Games Twist:
 * - Emerald: Tier 1 = 1.6x, Tier 2 = 5.0x, Tier 3 = 10.5x, Tier 4 = 18.0x (10.5 + 7.5 locked bonus)
 * - Amber: Tier 1 = 2.5x, Tier 2 = 8.0x, Tier 3 = 16.5x, Tier 4 = 28.5x, Tier 5 = 45.0x, Tier 6 = 66.0x (45 + 21 locked bonus)
 * - Amethyst: Tier 1 = 4.0x, Tier 2 = 13.0x, Tier 3 = 28.5x, Tier 4 = 53.0x, Tier 5 = 88.0x, Tier 6 = 137.5x, Tier 7 = 205.0x, Tier 8 = 500.0x
 */
export function getRingMultiplier(ringId: 'emerald' | 'amber' | 'amethyst', level: number): number {
  if (level <= 0) return 0;

  if (ringId === 'emerald') {
    if (level === 1) return 1.6;
    if (level === 2) return 5.0;
    if (level === 3) return 10.5;
    if (level === 4) return 18.0; // 10.5 + 7.5 bonus
    return round2(18.0 + (level - 4) * 7.5);
  }

  if (ringId === 'amber') {
    if (level === 1) return 2.5;
    if (level === 2) return 8.0;
    if (level === 3) return 16.5;
    if (level === 4) return 28.5;
    if (level === 5) return 45.0;
    if (level === 6) return 66.0; // 45.0 + 21.0 bonus
    return round2(66.0 + (level - 6) * 21.0);
  }

  if (ringId === 'amethyst') {
    const tiers = [4.0, 13.0, 28.5, 53.0, 88.0, 137.5, 205.0, 500.0];
    if (level <= tiers.length) {
      return tiers[level - 1] ?? 0;
    }
    return round2(500.0 + (level - tiers.length) * 100.0);
  }

  return 0;
}

/**
 * Returns the incremental multiplier gained by advancing this ring to the given level.
 */
export const getSymbolMultiplier = (symbol: TwistSymbol, level: number): number => getSymbolStepMultiplier(symbol, level);
export function getSymbolStepMultiplier(symbol: TwistSymbol, currentLevel: number): number {
  if (symbol !== 'emerald' && symbol !== 'amber' && symbol !== 'amethyst') return 0;
  if (symbol === 'emerald' && currentLevel > 4) return 7.5;
  if (symbol === 'amber' && currentLevel > 6) return 21.0;
  if (symbol === 'amethyst' && currentLevel > 8) return 100.0;
  const currentMult = getRingMultiplier(symbol, currentLevel);
  const prevMult = getRingMultiplier(symbol, currentLevel - 1);
  return round2(Math.max(0, currentMult - prevMult));
}

/**
 * Returns the latest advanced ring, its tier, and the step multiplier gained by that tier.
 */
export function getLatestRingStep(
  levels: TwistRingLevels,
  lastSymbol?: TwistSymbol | null
): { symbol: 'emerald' | 'amber' | 'amethyst'; tier: number; stepMultiplier: number } {
  let sym: 'emerald' | 'amber' | 'amethyst' = 'emerald';
  if (lastSymbol === 'emerald' || lastSymbol === 'amber' || lastSymbol === 'amethyst') {
    if (levels[lastSymbol] > 0) {
      sym = lastSymbol;
    }
  } else {
    if (levels.amethyst > 0) sym = 'amethyst';
    else if (levels.amber > 0) sym = 'amber';
    else if (levels.emerald > 0) sym = 'emerald';
  }
  const tier = levels[sym] || 0;
  const stepMultiplier = getSymbolStepMultiplier(sym, tier);
  return { symbol: sym, tier, stepMultiplier };
}

/**
 * Total active multiplier is the sum of the highest checkpoints reached on each ring.
 */
export function calculateTwistMultiplier(levels: TwistRingLevels): number {
  const em = getRingMultiplier('emerald', levels.emerald);
  const am = getRingMultiplier('amber', levels.amber);
  const pm = getRingMultiplier('amethyst', levels.amethyst);
  return round2(em + am + pm);
}

/**
 * Roll a Twist symbol from a float in [0, 1).
 */
export function rollTwistSymbolFromFloat(float: number): TwistSymbol {
  let r = float * TOTAL_SYMBOL_WEIGHT;

  const entries: [TwistSymbol, number][] = [
    ['emerald', SYMBOL_WEIGHTS.emerald],
    ['amber', SYMBOL_WEIGHTS.amber],
    ['amethyst', SYMBOL_WEIGHTS.amethyst],
    ['neutral', SYMBOL_WEIGHTS.neutral],
    ['dark_gem', SYMBOL_WEIGHTS.dark_gem],
  ];

  for (const [sym, weight] of entries) {
    if (r < weight) {
      return sym;
    }
    r -= weight;
  }

  return 'neutral';
}

/**
 * Deterministically roll symbol for a specific spin index in a round.
 * Identical to backend rollDeterministicSpin.
 */
export function rollDeterministicSpin(
  serverSeed: string,
  clientSeed: string,
  nonce: number,
  spinIndex: number
): { symbol: TwistSymbol; float: number } {
  const fairRandom = createFairRandom({
    serverSeed,
    clientSeed: `${clientSeed}:${spinIndex}`,
    nonce,
  });

  const float = fairRandom();
  const symbol = rollTwistSymbolFromFloat(float);
  return { symbol, float };
}

/**
 * Roll a Twist symbol using a PRNG float in [0, 1).
 */
export function rollTwistSymbol(random: () => number): { symbol: TwistSymbol; float: number } {
  const float = random();
  const symbol = rollTwistSymbolFromFloat(float);
  return { symbol, float };
}

/**
 * Apply a symbol roll to current ring levels following Stake / InOut Games standard:
 * - Gem lands: respective ring advances by 1 tier.
 * - Dark Gem lands: all active rings step back by 1 tier. If all rings reach 0 -> bust!
 * - Neutral Stone lands: no progress changes.
 */
export function applyTwistSymbol(
  current: TwistRingLevels,
  symbol: TwistSymbol,
): { next: TwistRingLevels; isBust: boolean; isBonus: boolean; hitMultiplier: number } {
  const next: TwistRingLevels = { ...current };

  if (symbol === 'emerald') {
    next.emerald = next.emerald + 1;
    const hitMultiplier = getSymbolStepMultiplier('emerald', next.emerald);
    return { next, isBust: false, isBonus: false, hitMultiplier };
  }

  if (symbol === 'amber') {
    next.amber = next.amber + 1;
    const hitMultiplier = getSymbolStepMultiplier('amber', next.amber);
    return { next, isBust: false, isBonus: false, hitMultiplier };
  }

  if (symbol === 'amethyst') {
    next.amethyst = next.amethyst + 1;
    const hitMultiplier = getSymbolStepMultiplier('amethyst', next.amethyst);
    return { next, isBust: false, isBonus: false, hitMultiplier };
  }

  if (symbol === 'neutral') {
    return { next, isBust: false, isBonus: false, hitMultiplier: 0 };
  }

  if (symbol === 'dark_gem') {
    next.emerald = Math.max(0, next.emerald - 1);
    next.amber = Math.max(0, next.amber - 1);
    next.amethyst = Math.max(0, next.amethyst - 1);
    const isBust = next.emerald === 0 && next.amber === 0 && next.amethyst === 0;
    return {
      next,
      isBust,
      isBonus: false,
      hitMultiplier: 0,
    };
  }

  return { next, isBust: false, isBonus: false, hitMultiplier: 0 };
}
