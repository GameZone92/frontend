import type {
  FishPrawnCrabBet,
  FishPrawnCrabBetKey,
  FishPrawnCrabBets,
  FishPrawnCrabColor,
  FishPrawnCrabColorCount,
  FishPrawnCrabDice,
  FishPrawnCrabPaying,
  FishPrawnCrabSymbol,
} from '../types';

/** The die's six faces: face 1 is the first symbol. */
export const SYMBOLS: FishPrawnCrabSymbol[] = ['fish', 'crab', 'gourd', 'deer', 'prawn', 'rooster'];

export const SYMBOL_LABEL: Record<FishPrawnCrabSymbol, string> = {
  fish: 'Fish',
  crab: 'Crab',
  gourd: 'Gourd',
  deer: 'Deer',
  prawn: 'Prawn',
  rooster: 'Rooster',
};

export const COLORS: FishPrawnCrabColor[] = ['red', 'green', 'blue'];

export const COLOR_LABEL: Record<FishPrawnCrabColor, string> = {
  red: 'Red',
  green: 'Green',
  blue: 'Blue',
};

/** Two symbols of each color. */
export const SYMBOL_COLOR: Record<FishPrawnCrabSymbol, FishPrawnCrabColor> = {
  fish: 'red',
  rooster: 'red',
  crab: 'green',
  prawn: 'green',
  gourd: 'blue',
  deer: 'blue',
};

/**
 * What a bet pays per unit staked, on top of the stake coming back: the board's
 * "1:10" is 10 here and returns 11× the stake.
 */
export const PAYS = {
  /** A symbol, by how many dice show it. */
  single: { 1: 1, 2: 2, 3: 15.7 },
  pair: 10,
  triple: 180,
  anyTriple: 30,
  combo: 5,
  /** A color, by how many dice show it (exactly that many). */
  color: { 1: 1, 2: 3, 3: 23 },
  anyColor: 7,
} as const;

/** The biggest return on a stake, stake included. */
export const MAX_MULTIPLIER = 1 + PAYS.triple;

/** Each symbol pairs up with each one after it: 15 combinations. */
const COMBOS = SYMBOLS.flatMap((a, i) =>
  SYMBOLS.slice(i + 1).map((b) => [a, b] as [FishPrawnCrabSymbol, FishPrawnCrabSymbol]),
);

const COLOR_COUNTS: FishPrawnCrabColorCount[] = [1, 2, 3];

/** Every spot on the board. */
export const BETS: FishPrawnCrabBet[] = [
  ...SYMBOLS.map((symbol) => ({ key: `single-${symbol}`, kind: 'single', symbol }) as const),
  ...SYMBOLS.map((symbol) => ({ key: `pair-${symbol}`, kind: 'pair', symbol }) as const),
  ...SYMBOLS.map((symbol) => ({ key: `triple-${symbol}`, kind: 'triple', symbol }) as const),
  { key: 'any-triple', kind: 'any-triple' },
  ...COMBOS.map((symbols) => ({ key: `combo-${symbols[0]}-${symbols[1]}`, kind: 'combo', symbols }) as const),
  ...COLOR_COUNTS.flatMap((count) =>
    COLORS.map((color) => ({ key: `color-${color}-${count}`, kind: 'color', color, count }) as const),
  ),
  { key: 'any-color', kind: 'any-color' },
];

const BET_BY_KEY = new Map<string, FishPrawnCrabBet>(BETS.map((bet) => [bet.key, bet]));

export function betOf(key: FishPrawnCrabBetKey): FishPrawnCrabBet {
  return BET_BY_KEY.get(key)!;
}

/** The stakes in board order, skipping spots with none. */
export function stakedBets(bets: FishPrawnCrabBets): { bet: FishPrawnCrabBet; stake: number }[] {
  return BETS.flatMap((bet) => {
    const stake = bets[bet.key] ?? 0;
    return stake > 0 ? [{ bet, stake }] : [];
  });
}

/** "Fish", "Pair of Fish", "Fish + Crab", "2 Red" … */
export function betLabel(bet: FishPrawnCrabBet): string {
  switch (bet.kind) {
    case 'single':
      return SYMBOL_LABEL[bet.symbol];
    case 'pair':
      return `Pair of ${SYMBOL_LABEL[bet.symbol]}`;
    case 'triple':
      return `Triple ${SYMBOL_LABEL[bet.symbol]}`;
    case 'any-triple':
      return 'Any Triple';
    case 'combo':
      return `${SYMBOL_LABEL[bet.symbols[0]]} + ${SYMBOL_LABEL[bet.symbols[1]]}`;
    case 'color':
      return `${bet.count} ${COLOR_LABEL[bet.color]}`;
    case 'any-color':
      return 'Any Color ×3';
  }
}

/** Draws the three dice from `random` (the round's seeded float source, see core/fair): three floats, so the verifier replays it exactly. */
export function drawDice(random: () => number = Math.random): FishPrawnCrabDice {
  const die = () => SYMBOLS[Math.floor(random() * SYMBOLS.length)]!;
  return [die(), die(), die()];
}

/** Dice showing `symbol`. */
export function hitsOf(symbol: FishPrawnCrabSymbol, dice: readonly FishPrawnCrabSymbol[]): number {
  return dice.filter((d) => d === symbol).length;
}

/** Dice showing `color`. */
export function colorHitsOf(color: FishPrawnCrabColor, dice: readonly FishPrawnCrabSymbol[]): number {
  return dice.filter((d) => SYMBOL_COLOR[d] === color).length;
}

/** What a bet returns per unit staked (stake included); 0 when it loses. */
export function betMultiplier(bet: FishPrawnCrabBet, dice: readonly FishPrawnCrabSymbol[]): number {
  switch (bet.kind) {
    case 'single': {
      const hits = hitsOf(bet.symbol, dice);
      return hits === 0 ? 0 : 1 + PAYS.single[hits as 1 | 2 | 3];
    }
    case 'pair':
      return hitsOf(bet.symbol, dice) >= 2 ? 1 + PAYS.pair : 0;
    case 'triple':
      return hitsOf(bet.symbol, dice) === 3 ? 1 + PAYS.triple : 0;
    case 'any-triple':
      return dice.every((d) => d === dice[0]) ? 1 + PAYS.anyTriple : 0;
    case 'combo':
      return dice.includes(bet.symbols[0]) && dice.includes(bet.symbols[1]) ? 1 + PAYS.combo : 0;
    case 'color':
      return colorHitsOf(bet.color, dice) === bet.count ? 1 + PAYS.color[bet.count] : 0;
    case 'any-color':
      return COLORS.some((color) => colorHitsOf(color, dice) === 3) ? 1 + PAYS.anyColor : 0;
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function settleBets(
  bets: FishPrawnCrabBets,
  dice: readonly FishPrawnCrabSymbol[],
): { totalPayout: number; paying: FishPrawnCrabPaying[] } {
  const paying: FishPrawnCrabPaying[] = [];
  let totalPayout = 0;
  for (const { bet, stake } of stakedBets(bets)) {
    const payout = round2(stake * betMultiplier(bet, dice));
    if (payout > 0) {
      paying.push({ key: bet.key, stake, payout });
      totalPayout += payout;
    }
  }
  return { totalPayout: round2(totalPayout), paying };
}

/** "Fish, Crab, Fish". */
export function diceLabel(dice: readonly FishPrawnCrabSymbol[]): string {
  return dice.map((d) => SYMBOL_LABEL[d]).join(', ');
}
