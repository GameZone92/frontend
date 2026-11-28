/**
 * `idle`: the board takes chips and the last result shows. `spark`: a bet is
 * in and a sparked color lights up (spark rounds only). `rolling`: the three
 * dice tumble and land.
 */
export type ColorDiceStatus = 'idle' | 'spark' | 'rolling';

export type ColorDiceMode = 'manual' | 'auto';

export type ColorDiceColor = 'yellow' | 'white' | 'pink' | 'blue' | 'orange' | 'green';

export type ColorDiceBets = Record<ColorDiceColor, number>;

export type ColorDiceDice = [ColorDiceColor, ColorDiceColor, ColorDiceColor];

/** A color lit before the roll: each die that shows it pays `multiplier`× the stake. */
export interface ColorDiceSpark {
  color: ColorDiceColor;
  multiplier: number;
}

/** How a round came out, before any stakes. */
export interface ColorDiceOutcome {
  dice: ColorDiceDice;
  spark: ColorDiceSpark | null;
}

export interface ColorDiceRound extends ColorDiceOutcome {
  id: string;
  bets: ColorDiceBets;
  totalStake: number;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  /** Where the seeds come from: the local seed pair (demo rounds) or the server's (real rounds). */
  seedSource?: 'local' | 'server';
}

export interface ColorDiceResult extends ColorDiceOutcome {
  kind: 'win' | 'push' | 'loss';
  totalStake: number;
  payout: number;
  /** Colors that paid back more than nothing. */
  paying: { color: ColorDiceColor; stake: number; payout: number }[];
}
