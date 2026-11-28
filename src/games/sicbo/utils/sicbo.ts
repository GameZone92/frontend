import type { SicBoBet, SicBoBetKey, SicBoBets, SicBoDice, SicBoFace, SicBoPaying, SicBoTotal } from '../types';

export const FACES: SicBoFace[] = [1, 2, 3, 4, 5, 6];

/** Totals 4–10 are small, 11–17 big. */
export const SMALL_TOTALS: SicBoTotal[] = [4, 5, 6, 7, 8, 9, 10];
export const BIG_TOTALS: SicBoTotal[] = [11, 12, 13, 14, 15, 16, 17];
export const TOTALS: SicBoTotal[] = [...SMALL_TOTALS, ...BIG_TOTALS];

/**
 * What a bet pays per unit staked, on top of the stake coming back: the board's
 * "1:10" is 10 here and returns 11× the stake.
 */
export const PAYS = {
  /** Small, Big, Odd and Even. */
  even: 1,
  anyTriple: 30,
  triple: 180,
  double: 10,
  combo: 5,
  /** A face, by how many dice show it. */
  single: { 1: 1, 2: 2, 3: 15.7 },
  total: {
    4: 60,
    5: 30,
    6: 18,
    7: 12,
    8: 8,
    9: 6,
    10: 6,
    11: 6,
    12: 6,
    13: 8,
    14: 12,
    15: 18,
    16: 30,
    17: 60,
  } satisfies Record<SicBoTotal, number>,
} as const;

/** The biggest return on a stake, stake included. */
export const MAX_MULTIPLIER = 1 + PAYS.triple;

/** Each face pairs up with each one after it: 15 combinations. */
export const COMBOS: [SicBoFace, SicBoFace][] = FACES.flatMap((a, i) =>
  FACES.slice(i + 1).map((b) => [a, b] as [SicBoFace, SicBoFace]),
);

/** Every spot on the board. */
export const BETS: SicBoBet[] = [
  { key: 'small', kind: 'small' },
  { key: 'odd', kind: 'odd' },
  { key: 'any-triple', kind: 'any-triple' },
  { key: 'even', kind: 'even' },
  { key: 'big', kind: 'big' },
  ...FACES.map((face) => ({ key: `triple-${face}`, kind: 'triple', face }) as const),
  ...FACES.map((face) => ({ key: `double-${face}`, kind: 'double', face }) as const),
  ...TOTALS.map((total) => ({ key: `total-${total}`, kind: 'total', total }) as const),
  ...COMBOS.map((faces) => ({ key: `combo-${faces[0]}-${faces[1]}`, kind: 'combo', faces }) as const),
  ...FACES.map((face) => ({ key: `single-${face}`, kind: 'single', face }) as const),
];

const BET_BY_KEY = new Map<string, SicBoBet>(BETS.map((bet) => [bet.key, bet]));

export function betOf(key: SicBoBetKey): SicBoBet {
  return BET_BY_KEY.get(key)!;
}

/** The stakes in board order, skipping spots with none. */
export function stakedBets(bets: SicBoBets): { bet: SicBoBet; stake: number }[] {
  return BETS.flatMap((bet) => {
    const stake = bets[bet.key] ?? 0;
    return stake > 0 ? [{ bet, stake }] : [];
  });
}

/** "Small", "Triple 3s", "Double 5s", "Total 10", "1 & 2", "Single 4". */
export function betLabel(bet: SicBoBet): string {
  switch (bet.kind) {
    case 'small':
      return 'Small';
    case 'big':
      return 'Big';
    case 'odd':
      return 'Odd';
    case 'even':
      return 'Even';
    case 'any-triple':
      return 'Any Triple';
    case 'triple':
      return `Triple ${bet.face}s`;
    case 'double':
      return `Double ${bet.face}s`;
    case 'total':
      return `Total ${bet.total}`;
    case 'combo':
      return `${bet.faces[0]} & ${bet.faces[1]}`;
    case 'single':
      return `Single ${bet.face}`;
  }
}

/** What fits in the players panel's narrow "Select" column: "10", "Small", "333", "55", "1-2", "#4". */
export function betShortLabel(bet: SicBoBet): string {
  switch (bet.kind) {
    case 'triple':
      return `${bet.face}${bet.face}${bet.face}`;
    case 'double':
      return `${bet.face}${bet.face}`;
    case 'total':
      return String(bet.total);
    case 'combo':
      return `${bet.faces[0]}-${bet.faces[1]}`;
    case 'single':
      return `#${bet.face}`;
    default:
      return betLabel(bet);
  }
}

/** Draws the three dice from `random` (the round's seeded float source, see core/fair): three floats, so the verifier replays it exactly. */
export function drawDice(random: () => number = Math.random): SicBoDice {
  const die = () => FACES[Math.floor(random() * FACES.length)]!;
  return [die(), die(), die()];
}

export const totalOf = (dice: readonly SicBoFace[]) => dice.reduce<number>((sum, d) => sum + d, 0);

export const isTriple = (dice: readonly SicBoFace[]) => dice[0] === dice[1] && dice[1] === dice[2];

/** Dice showing `face`. */
export const hitsOf = (face: SicBoFace, dice: readonly SicBoFace[]) => dice.filter((d) => d === face).length;

/** Small or big, except a triple, which is neither (it's what makes the even-money bets lose). */
export function sizeOf(dice: readonly SicBoFace[]): 'small' | 'big' | 'triple' {
  if (isTriple(dice)) return 'triple';
  return totalOf(dice) <= 10 ? 'small' : 'big';
}

/** What a bet returns per unit staked (stake included); 0 when it loses. */
export function betMultiplier(bet: SicBoBet, dice: readonly SicBoFace[]): number {
  const total = totalOf(dice);
  const triple = isTriple(dice);
  const even = 1 + PAYS.even;
  switch (bet.kind) {
    case 'small':
      return !triple && total <= 10 ? even : 0;
    case 'big':
      return !triple && total >= 11 ? even : 0;
    case 'odd':
      return !triple && total % 2 === 1 ? even : 0;
    case 'even':
      return !triple && total % 2 === 0 ? even : 0;
    case 'any-triple':
      return triple ? 1 + PAYS.anyTriple : 0;
    case 'triple':
      return hitsOf(bet.face, dice) === 3 ? 1 + PAYS.triple : 0;
    case 'double':
      return hitsOf(bet.face, dice) >= 2 ? 1 + PAYS.double : 0;
    case 'total':
      return total === bet.total ? 1 + PAYS.total[bet.total] : 0;
    case 'combo':
      return dice.includes(bet.faces[0]) && dice.includes(bet.faces[1]) ? 1 + PAYS.combo : 0;
    case 'single': {
      const hits = hitsOf(bet.face, dice);
      return hits === 0 ? 0 : 1 + PAYS.single[hits as 1 | 2 | 3];
    }
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function settleBets(
  bets: SicBoBets,
  dice: readonly SicBoFace[],
): { totalPayout: number; paying: SicBoPaying[] } {
  const paying: SicBoPaying[] = [];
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

/** "3 · 4 · 4". */
export const diceLabel = (dice: readonly SicBoFace[]) => dice.join(' · ');

/** "11 Big", "9 Small", "Triple 3s". */
export function rollLabel(dice: readonly SicBoFace[]): string {
  const size = sizeOf(dice);
  return size === 'triple' ? `Triple ${dice[0]}s` : `${totalOf(dice)} ${size === 'small' ? 'Small' : 'Big'}`;
}
