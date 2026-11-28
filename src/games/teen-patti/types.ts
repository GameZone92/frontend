/**
 * `betting`: the table is open and the countdown runs. `dealing`: three cards
 * each to Player A and Player B. `result`: the hands and paying zones show
 * until the next round opens.
 */
export type TeenPattiPhase = 'betting' | 'dealing' | 'result';

export type TeenPattiSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface TeenPattiCard {
  id: string;
  /** 2–14, ace high. */
  rank: number;
  suit: TeenPattiSuit;
}

export type TeenPattiSide = 'a' | 'b';

export type TeenPattiBetKey =
  | 'playerA'
  | 'playerB'
  | 'pairPlusA'
  | 'pairPlusB'
  | 'sixCardBonus';

export type TeenPattiWinner = TeenPattiSide | 'tie';

/** A three-card hand, lowest to highest. */
export type TeenPattiHandRank =
  | 'high-card'
  | 'pair'
  | 'color'
  | 'sequence'
  | 'pure-sequence'
  | 'trail';

/** The best five-card poker hand out of all six cards, lowest to highest. */
export type TeenPattiBonusRank =
  | 'high-card'
  | 'pair'
  | 'two-pair'
  | 'three-of-a-kind'
  | 'straight'
  | 'flush'
  | 'full-house'
  | 'four-of-a-kind'
  | 'straight-flush'
  | 'royal-flush';

export type TeenPattiBets = Record<TeenPattiBetKey, number>;

/** How a dealt round came out, before any stakes. */
export interface TeenPattiOutcome {
  winner: TeenPattiWinner;
  rankA: TeenPattiHandRank;
  rankB: TeenPattiHandRank;
  bonus: TeenPattiBonusRank;
}

export interface TeenPattiRound extends TeenPattiOutcome {
  id: string;
  bets: TeenPattiBets;
  totalStake: number;
  handA: TeenPattiCard[];
  handB: TeenPattiCard[];
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface TeenPattiResult extends TeenPattiOutcome {
  kind: 'win' | 'push' | 'loss';
  totalStake: number;
  payout: number;
  /** Zones that paid back more than nothing. */
  paying: { key: TeenPattiBetKey; stake: number; payout: number }[];
}

/** One bet on the table this round, for the players panel. */
export interface TeenPattiTableBet {
  id: string;
  player: string;
  key: TeenPattiBetKey;
  amount: number;
}
