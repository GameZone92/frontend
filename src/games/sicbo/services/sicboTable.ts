/**
 * The other players at the table. There's no Sic Bo room on the server yet, so
 * in demo play (and where the environment turns bots on, never in production)
 * the table is seated with simulated players; with neither, it's just you.
 *
 * A live room only needs to feed the store the same thing `planTable` returns,
 * one bet at a time: who placed it, on which spot, how much (see
 * `addTableBet` in the store).
 */
import { appConfig } from '../../../config';
import { isDemoSession } from '../../core/platform';
import type { SicBoBetKey, SicBoFace, SicBoTotal } from '../types';
import { COMBOS, FACES, TOTALS } from '../utils/sicbo';

/** True when the table seats simulated players. Read as each round opens, so a demo switch applies from the next round. */
export function tableHasBots(): boolean {
  return isDemoSession() || appConfig.features?.enableBots === true;
}

/** One bet a simulated player places, `at` ms after the board opens. */
export interface PlannedTableBet {
  at: number;
  playerId: string;
  name: string;
  key: SicBoBetKey;
  amount: number;
}

const NAMES = [
  'LuckyLotus',
  'DiceDuke',
  'MidnightMango',
  'Kestrel88',
  'Ruby_Rain',
  'OrbitOwl',
  'TigerTeo',
  'Mira.K',
  'SaltyPanda',
  'Jinx404',
  'VelvetVee',
  'NorthStar7',
  'PebbleRoll',
  'Quokka',
  'ZaraBets',
  'HexHound',
  'CoralCove',
  'BaoBao',
  'RinTheRed',
  'OakAndAsh',
];

/** What a player usually stakes per bet; each picks one and sometimes doubles or triples it. */
const BASE_AMOUNTS = [1, 2, 5, 5, 10, 10, 20, 25, 50, 100];

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)]!;

/** The middle totals come up most, so they're backed most. */
const TOTAL_WEIGHTS: Record<SicBoTotal, number> = {
  4: 1,
  5: 2,
  6: 3,
  7: 4,
  8: 5,
  9: 6,
  10: 7,
  11: 7,
  12: 6,
  13: 5,
  14: 4,
  15: 3,
  16: 2,
  17: 1,
};

function weighted<T>(entries: readonly [number, T][], random: () => number): T {
  const sum = entries.reduce((s, [w]) => s + w, 0);
  let r = random() * sum;
  for (const [w, value] of entries) {
    r -= w;
    if (r < 0) return value;
  }
  return entries[entries.length - 1]![1];
}

/** Most players back the even-money spots, some a total or a face, few the long shots. */
const KINDS: [number, (random: () => number) => SicBoBetKey][] = [
  [16, () => 'small'],
  [16, () => 'big'],
  [9, () => 'odd'],
  [9, () => 'even'],
  [20, (r) => `total-${weighted(TOTALS.map((t) => [TOTAL_WEIGHTS[t], t] as [number, SicBoTotal]), r)}`],
  [12, (r) => `single-${pick(FACES, r)}`],
  [8, (r) => {
    const [a, b] = pick(COMBOS, r);
    return `combo-${a}-${b}`;
  }],
  [5, () => 'any-triple'],
  [4, (r) => `double-${pick(FACES, r) as SicBoFace}`],
  [2, (r) => `triple-${pick(FACES, r) as SicBoFace}`],
];

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Seats 4–10 players for a round and plans their bets: one to four each, spread
 * over the betting window (none in its last half second, so they all land
 * before it closes).
 */
export function planTable(betMs: number, random: () => number = Math.random): PlannedTableBet[] {
  const seats = 4 + Math.floor(random() * 7);
  const names = [...NAMES].sort(() => random() - 0.5).slice(0, seats);
  const window = Math.max(0, betMs - 1_200);

  return names.flatMap((name, seat) => {
    const playerId = `bot-${seat}-${name}`;
    const base = pick(BASE_AMOUNTS, random);
    const count = weighted<number>(
      [
        [5, 1],
        [4, 2],
        [2, 3],
        [1, 4],
      ],
      random,
    );
    // Each player comes in at their own moment and places the rest of their bets soon after.
    const arrives = 300 + random() * window * 0.7;
    return Array.from({ length: count }, (_, i) => ({
      at: Math.min(betMs - 500, Math.round(arrives + i * (250 + random() * 900))),
      playerId,
      name,
      key: weighted(KINDS, random)(random),
      amount: round2(base * weighted<number>([[6, 1], [2, 2], [1, 3]], random)),
    }));
  });
}
