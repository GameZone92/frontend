export type BubbleDifficulty = 'low' | 'high';

/** Colour band of a pair of rows, bottom to top. */
export type BubbleTier = 'green' | 'amber' | 'blue' | 'purple';

/** What sits in a cell: a plain multiplier, a mystery reward or the jackpot gift. */
export type BubbleKind = 'plain' | 'mystery' | 'gift';

/**
 * The wall the croc climbs: a multiplier per cell and where the specials sit.
 * It stays until the jackpot is won, the croc has nowhere left to go, or the
 * player changes it.
 */
export interface BubbleMap {
  difficulty: BubbleDifficulty;
  /** Multiplier of each cell, by cell id (unused on the mystery and gift cells). */
  values: number[];
  /** Cell ids of the mystery bubbles. */
  mysteries: number[];
  giftId: number;
  /** The gap in the bottom row the croc starts in. */
  start: number;
}

/**
 * `throwing`: the croc is chopping at a bubble (a throw is one bet). `landing`:
 * it hit: the bubble bursts and the croc walks into the hole, or the axe bounces off (and the croc may get angry). `jackpot`: the gift popped, the map ends.
 * `entering`: a new map was just dealt (after the jackpot or a dead end, Change map, a new difficulty): the croc comes down from
 * the top of the game into its starting gap (`CROC_ENTER_MS`), and nothing can be thrown until it is there.
 */
export type BubblePhase = 'idle' | 'throwing' | 'landing' | 'jackpot' | 'entering';

export interface BubbleThrowResult {
  /** The bubble burst (always for a mystery); the croc moves into it. */
  popped: boolean;
  /** Paid multiplier: the bubble's, a mystery's reward, or 0 for a miss. */
  multiplier: number;
}

/** The axe throw in progress, shown by the board. */
export interface BubbleThrow {
  /** Bumped every throw, so each one animates afresh. */
  no: number;
  target: number;
  kind: BubbleKind;
  /** Chopped by an angry croc, at the fast pace (`paceOf` in utils/timing.ts). Fixed when the throw starts. */
  fast: boolean;
  /** Known once the axe hits. */
  result: BubbleThrowResult | null;
  /** After a miss: ms from the impact until the new axe lands in the croc's hand and it can chop again. */
  rearmMs?: number;
}

/** One bet: one throw of the axe at one bubble. */
export interface BubbleBet {
  id: string;
  bet: number;
  difficulty: BubbleDifficulty;
  kind: BubbleKind;
  tier: BubbleTier;
  /** The multiplier the bubble showed (null for a mystery, whose reward is drawn). */
  offered: number | null;
  popped: boolean;
  multiplier: number;
  payout: number;
  outcome: 'win' | 'loss' | 'push';
  /** The float that decided the throw. */
  roll: number;
  timestamp: number;
}
