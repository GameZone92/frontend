import type {
  ColorDiceBets,
  ColorDiceColor,
  ColorDiceDice,
  ColorDiceOutcome,
  ColorDiceSpark,
} from '../types';

export const COLORS: ColorDiceColor[] = ['yellow', 'white', 'pink', 'blue', 'orange', 'green'];

export const EMPTY_BETS: ColorDiceBets = {
  yellow: 0,
  white: 0,
  pink: 0,
  blue: 0,
  orange: 0,
  green: 0,
};

export const COLOR_LABEL: Record<ColorDiceColor, string> = {
  yellow: 'Yellow',
  white: 'White',
  pink: 'Pink',
  blue: 'Blue',
  orange: 'Orange',
  green: 'Green',
};

/** How often a round brings a spark. */
export const SPARK_CHANCE = 1 / 3;

/** What a sparked color pays per matching die, and how often (weights out of 200). */
export const SPARK_TABLE: { multiplier: number; weight: number }[] = [
  { multiplier: 2, weight: 156 },
  { multiplier: 3, weight: 28 },
  { multiplier: 5, weight: 10 },
  { multiplier: 10, weight: 5 },
  { multiplier: 25, weight: 1 },
];

const SPARK_WEIGHT = SPARK_TABLE.reduce((sum, row) => sum + row.weight, 0);

export const SPARK_MAX = Math.max(...SPARK_TABLE.map((row) => row.multiplier));

/** Three dice on a sparked color at the top multiplier. */
export const MAX_MULTIPLIER = 1 + 3 * SPARK_MAX;

/** The multiplier a float in [0, SPARK_WEIGHT) picks off the table. */
function sparkMultiplier(pick: number): number {
  let acc = 0;
  for (const row of SPARK_TABLE) {
    acc += row.weight;
    if (pick < acc) return row.multiplier;
  }
  return SPARK_TABLE[SPARK_TABLE.length - 1]!.multiplier;
}

/**
 * Draws a round from `random` (the round's seeded float source, see core/fair).
 * It always takes six floats, in this order: spark or not, the spark's color,
 * its multiplier, then the three dice; so the verifier replays it exactly.
 */
export function drawRound(random: () => number = Math.random): ColorDiceOutcome {
  const sparkRoll = random();
  const sparkColor = COLORS[Math.floor(random() * COLORS.length)]!;
  const multiplier = sparkMultiplier(random() * SPARK_WEIGHT);
  const die = () => COLORS[Math.floor(random() * COLORS.length)]!;
  const dice: ColorDiceDice = [die(), die(), die()];
  const spark: ColorDiceSpark | null = sparkRoll < SPARK_CHANCE ? { color: sparkColor, multiplier } : null;
  return { dice, spark };
}

/** Dice showing `color`. */
export function hitsOf(color: ColorDiceColor, dice: readonly ColorDiceColor[]): number {
  return dice.filter((d) => d === color).length;
}

/** What one matching die pays on `color` this round (1, or the spark's multiplier). */
export function perDieOf(color: ColorDiceColor, spark: ColorDiceSpark | null): number {
  return spark?.color === color ? spark.multiplier : 1;
}

/** What a color returns per unit staked (stake included); 0 when no die shows it. */
export function colorMultiplier(color: ColorDiceColor, o: ColorDiceOutcome): number {
  const hits = hitsOf(color, o.dice);
  return hits === 0 ? 0 : 1 + hits * perDieOf(color, o.spark);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function settleBets(
  bets: ColorDiceBets,
  outcome: ColorDiceOutcome,
): {
  totalPayout: number;
  paying: { color: ColorDiceColor; stake: number; payout: number }[];
} {
  const paying: { color: ColorDiceColor; stake: number; payout: number }[] = [];
  let totalPayout = 0;
  for (const color of COLORS) {
    const stake = bets[color];
    if (!stake) continue;
    const payout = round2(stake * colorMultiplier(color, outcome));
    if (payout > 0) {
      paying.push({ color, stake, payout });
      totalPayout += payout;
    }
  }
  return { totalPayout: round2(totalPayout), paying };
}

/** "Red, Red, Blue". */
export function diceLabel(dice: readonly ColorDiceColor[]): string {
  return dice.map((d) => COLOR_LABEL[d]).join(', ');
}
