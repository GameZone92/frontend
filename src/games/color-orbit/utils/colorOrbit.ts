import type { ColorOrbitBets, ColorOrbitColor } from '../types';

export const COLORS: ColorOrbitColor[] = ['blue', 'pink', 'gold', 'pearl'];

export const EMPTY_BETS: ColorOrbitBets = {
  blue: 0,
  pink: 0,
  gold: 0,
  pearl: 0,
};

export const COLOR_LABEL: Record<ColorOrbitColor, string> = {
  blue: 'Blue',
  pink: 'Pink',
  gold: 'Gold',
  pearl: 'Pearl',
};

/** The ring's spin; the stage animates over exactly this long, then the round settles. */
export const SPIN_MS = 3_000;

/** Every other bead is blue; the ones between repeat this twice, so the two pearls face each other. */
const BETWEEN: ColorOrbitColor[] = ['pearl', 'pink', 'pink', 'gold', 'pink', 'pink', 'gold', 'pink', 'pink', 'gold'];

/** The ring, clockwise from the top: 20 blue, 12 pink, 6 gold, 2 pearl. */
export const RING: ColorOrbitColor[] = [...BETWEEN, ...BETWEEN].flatMap((color) => [color, 'blue' as const]);

/** Every other wedge of the wheel art is blue (the first, pearl); these are the ones between. */
const WEDGES_BETWEEN: ColorOrbitColor[] = [
  'gold',
  'pink',
  'pink',
  'pink',
  'gold',
  'gold',
  'pink',
  'pink',
  'pink',
  'pink',
  'gold',
  'gold',
  'pink',
  'pink',
  'pink',
  'gold',
];

/** The wedges Ring.svg draws, clockwise from the top: 15 blue, 10 pink, 6 gold, 1 pearl. */
export const WEDGES: ColorOrbitColor[] = WEDGES_BETWEEN.flatMap((color, i) => [
  i === 0 ? ('pearl' as const) : ('blue' as const),
  color,
]);

/**
 * The wedge each bead lands on. The art has fewer wedges than the ring has
 * beads, so a color's beads take turns on that color's wedges: the wedge under
 * the pointer is always the color that was drawn. Odds come from RING alone.
 */
export const WEDGE_OF_BEAD: number[] = RING.map((color, bead) => {
  const wedges = WEDGES.flatMap((c, wedge) => (c === color ? [wedge] : []));
  const nth = RING.slice(0, bead).filter((c) => c === color).length;
  return wedges[nth % wedges.length]!;
});

/** The bead a new ring rests on: its wedge faces the pearl, leaving the art as drawn, pearl at the top. */
export const HOME_BEAD = WEDGE_OF_BEAD.indexOf(WEDGES.length / 2);

/** What a color returns per unit staked (stake included): 96% of a fair price for its share of the ring. */
export const MULTIPLIER: Record<ColorOrbitColor, number> = {
  blue: 1.92,
  pink: 3.2,
  gold: 6.4,
  pearl: 19.2,
};

export const MAX_MULTIPLIER = Math.max(...COLORS.map((color) => MULTIPLIER[color]));

/** Beads of `color` on the ring. */
export function beadsOf(color: ColorOrbitColor): number {
  return RING.filter((c) => c === color).length;
}

/** The chance of landing on `color`, as a percentage. */
export function chanceOf(color: ColorOrbitColor): number {
  return (beadsOf(color) / RING.length) * 100;
}

/** Draws the bead from `random` (the round's seeded float source, see core/fair): one float, so the verifier replays it exactly. */
export function drawBead(random: () => number = Math.random): number {
  return Math.floor(random() * RING.length);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** What the stakes return when the ring lands on `color`: only the stake on that color pays. */
export function payoutOf(bets: ColorOrbitBets, color: ColorOrbitColor): number {
  return round2(bets[color] * MULTIPLIER[color]);
}
