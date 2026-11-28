import type { FairRandom } from '../../core/fair';
import type { BubbleDifficulty, BubbleKind, BubbleMap, BubbleThrowResult, BubbleTier } from '../types';

/*
 * The board: 8 rows of bubbles packed like a honeycomb. Rows are counted from
 * the bottom; even rows hold 8 bubbles, odd rows 7, set half a bubble in.
 * Cells are numbered bottom row first, left to right.
 */
export const ROWS = 8;
const WIDE = 8;
const NARROW = 7;
export const COLUMNS = WIDE;

export const rowWidth = (row: number) => (row % 2 === 0 ? WIDE : NARROW);

export interface BubbleCell {
  id: number;
  row: number;
  col: number;
}

const ROW_START: number[] = [];
export const CELLS: BubbleCell[] = [];
for (let row = 0; row < ROWS; row++) {
  ROW_START.push(CELLS.length);
  for (let col = 0; col < rowWidth(row); col++) CELLS.push({ id: CELLS.length, row, col });
}
export const CELL_COUNT = CELLS.length;
export const TOP_ROW = ROWS - 1;

export const cellId = (row: number, col: number) => ROW_START[row]! + col;

/** The jackpot gift: the middle of the top row. */
export const GIFT_ID = cellId(TOP_ROW, Math.floor(rowWidth(TOP_ROW) / 2));
/** The croc's gap: the middle of the bottom row (its 4th of 8), right under the gift. */
export const START_ID = cellId(0, rowWidth(0) / 2 - 1);

const TIERS: BubbleTier[] = ['green', 'amber', 'blue', 'purple'];
/** Two rows per colour, green at the bottom. */
export const tierOf = (row: number): BubbleTier => TIERS[Math.floor(row / 2)]!;
export const tierOfCell = (id: number): BubbleTier => tierOf(CELLS[id]!.row);

/**
 * Bubbles touching `id` the croc can throw at: the ones beside it in its row
 * and the two above it. It never goes back down.
 */
export function neighbours(id: number): number[] {
  const { row, col } = CELLS[id]!;
  const out: number[] = [];
  if (col > 0) out.push(cellId(row, col - 1));
  if (col < rowWidth(row) - 1) out.push(cellId(row, col + 1));
  if (row < TOP_ROW) {
    // A wide row's bubble sits between bubbles col - 1 and col of the narrow row above;
    // a narrow row's bubble sits between bubbles col and col + 1 of the wide row above.
    const left = row % 2 === 0 ? col - 1 : col;
    for (const c of [left, left + 1]) {
      if (c >= 0 && c < rowWidth(row + 1)) out.push(cellId(row + 1, c));
    }
  }
  return out;
}

/** The bubbles the croc can throw at from `current`: its neighbours that still have a bubble (`holes` don't). */
export function reachableCells(current: number, holes: ReadonlyArray<number>): number[] {
  return neighbours(current).filter((id) => !holes.includes(id));
}

/* ---- geometry, in bubble pitches (the distance between two neighbours) ---- */

/** Vertical distance between rows: the honeycomb packing (√3 / 2). */
const ROW_STEP = 0.87;
/** The croc's height (its picture's): a little smaller than a bubble, so it stands in its hole. */
export const CROC_HEIGHT = 0.86;
/** How far below its spot the croc's feet are: about the bottom of its hole. */
export const CROC_FEET_BELOW = 0.4;
export const BOARD_W = COLUMNS;
/** The croc stands in the bottom row, its feet just under the row's centre line: a little room below for them. */
export const BOARD_H = 1 + (ROWS - 1) * ROW_STEP + 0.06;
/** Bubble diameter, as a share of the pitch. */
export const BUBBLE_SIZE = 0.92;

/** Centre of a cell, in pitches from the board's top-left corner. */
export function cellCenter(id: number): { x: number; y: number } {
  const { row, col } = CELLS[id]!;
  return {
    x: row % 2 === 0 ? col + 0.5 : col + 1,
    y: 0.5 + (TOP_ROW - row) * ROW_STEP,
  };
}


/* ---- money ---- */

/** Every throw returns this share of the bet on average, whichever bubble it goes at. */
export const BUBBLE_RTP = 0.97;

/** A band of mystery rewards: a reward anywhere from `lo` to `hi`, with this chance. */
export interface RewardBand {
  lo: number;
  hi: number;
  chance: number;
}

export interface DifficultyConfig {
  label: string;
  /** Range of the multipliers in each colour band. */
  tiers: Record<BubbleTier, readonly [number, number]>;
  /** The gift in the middle of the top row. */
  jackpot: number;
  /**
   * What a mystery bubble pays: it always pops, with a random reward from
   * these bands (always below the jackpot). They average about the RTP.
   */
  rewards: RewardBand[];
}

export const DIFFICULTIES: Record<BubbleDifficulty, DifficultyConfig> = {
  low: {
    label: 'Low',
    tiers: { green: [1.1, 1.4], amber: [1.6, 2.4], blue: [2.6, 3.4], purple: [3.6, 4.9] },
    jackpot: 20,
    rewards: [
      { lo: 0.1, hi: 0.5, chance: 0.52 },
      { lo: 0.5, hi: 1, chance: 0.25 },
      { lo: 1, hi: 2, chance: 0.14 },
      { lo: 2, hi: 5, chance: 0.075 },
      { lo: 5, hi: 15, chance: 0.015 },
    ],
  },
  high: {
    label: 'High',
    tiers: { green: [1.3, 2], amber: [2.2, 3.6], blue: [4, 6.5], purple: [7, 12] },
    jackpot: 100,
    rewards: [
      { lo: 0.1, hi: 0.3, chance: 0.66 },
      { lo: 0.3, hi: 1, chance: 0.18 },
      { lo: 1, hi: 3, chance: 0.1 },
      { lo: 3, hi: 10, chance: 0.05 },
      { lo: 10, hi: 30, chance: 0.01 },
    ],
  },
};

/** The biggest reward a mystery can pay: always below the jackpot. */
export const mysteryMax = (difficulty: BubbleDifficulty) => {
  const { rewards } = DIFFICULTIES[difficulty];
  return rewards[rewards.length - 1]!.hi;
};

/** One decimal under 10x, whole numbers above. */
export const roundMultiplier = (value: number) => (value < 10 ? Math.round(value * 10) / 10 : Math.round(value));

/** As the bubbles print it: "2X", "2.4X", "12X". */
export const formatBubble = (value: number) => `${value < 10 ? Number(value.toFixed(1)) : Math.round(value)}X`;

/**
 * A fresh wall: the croc starts in the gap in the middle of the bottom row
 * (bubbles on both sides and above it), every bubble gets a
 * multiplier from its colour band's range, and each of the green, amber and
 * blue bands gets one mystery bubble. The gift is always in the middle of the
 * top row. Maps are the player's choice (Change
 * map); they never decide whether a throw pops.
 */
export function generateMap(difficulty: BubbleDifficulty, random: () => number = Math.random): BubbleMap {
  const { tiers } = DIFFICULTIES[difficulty];
  const values = CELLS.map(({ row }) => {
    const [lo, hi] = tiers[tierOf(row)];
    return roundMultiplier(lo + random() * (hi - lo));
  });
  const start = START_ID;
  const mysteries = [0, 1, 2].map((band) => {
    const row = band * 2 + (random() < 0.5 ? 0 : 1);
    const id = cellId(row, Math.floor(random() * rowWidth(row)));
    // Not in the croc's gap: move it one along.
    return id === start ? id + 1 : id;
  });
  return { difficulty, values, mysteries, giftId: GIFT_ID, start };
}

/** Is `map` a whole map for this board (e.g. one restored from storage)? */
export function isMap(map: unknown): map is BubbleMap {
  const m = map as BubbleMap | null;
  return (
    !!m &&
    Array.isArray(m.values) &&
    m.values.length === CELL_COUNT &&
    Array.isArray(m.mysteries) &&
    m.giftId === GIFT_ID &&
    m.start === START_ID &&
    (m.difficulty === 'low' || m.difficulty === 'high')
  );
}

export function kindOf(map: Pick<BubbleMap, 'giftId' | 'mysteries'>, id: number): BubbleKind {
  if (map.giftId === id) return 'gift';
  if (map.mysteries.includes(id)) return 'mystery';
  return 'plain';
}

/** The multiplier a throw at `id` pays if it pops: the bubble's, or the jackpot. Null for a mystery. */
export function offeredMultiplier(map: BubbleMap, id: number): number | null {
  const kind = kindOf(map, id);
  if (kind === 'mystery') return null;
  return kind === 'gift' ? DIFFICULTIES[map.difficulty].jackpot : map.values[id]!;
}

/** Chance a throw at a bubble paying `multiplier` pops it. */
export const popChance = (multiplier: number) => Math.min(1, BUBBLE_RTP / multiplier);

/** What a mystery pays on average. */
export const mysteryAverage = (difficulty: BubbleDifficulty) =>
  DIFFICULTIES[difficulty].rewards.reduce((sum, r) => sum + ((r.lo + r.hi) / 2) * r.chance, 0);

/**
 * The reward a float `f` falls on: its band by the bands' cumulative chances,
 * then the same float placed within the band, so one float gives any value
 * in it (rounded like the multipliers).
 */
function rewardFor(rewards: RewardBand[], f: number): number {
  let acc = 0;
  for (const r of rewards) {
    if (f < acc + r.chance) return roundMultiplier(r.lo + ((f - acc) / r.chance) * (r.hi - r.lo));
    acc += r.chance;
  }
  return rewards[rewards.length - 1]!.hi;
}

/**
 * Settles a throw from its float `f`: a plain bubble or the gift pops when
 * `f < RTP ÷ multiplier` and pays its multiplier; a mystery always pops and
 * pays the reward `f` falls on in its table.
 */
export function resolveThrow(
  difficulty: BubbleDifficulty,
  kind: BubbleKind,
  offered: number | null,
  f: number,
): BubbleThrowResult {
  if (kind === 'mystery' || offered === null) {
    return { popped: true, multiplier: rewardFor(DIFFICULTIES[difficulty].rewards, f) };
  }
  const popped = f < popChance(offered);
  return { popped, multiplier: popped ? offered : 0 };
}

/** The float a throw is settled with. */
export const drawRoll = (random: FairRandom) => random();
