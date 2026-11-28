export type BaccaratStatus = 'idle' | 'dealing';

export type BaccaratSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface BaccaratCard {
  id: string;
  rank: number;
  suit: BaccaratSuit;
}

export type BaccaratBetKey = 'player' | 'banker' | 'tie';

export type BaccaratOutcome = 'player' | 'banker' | 'tie';

export interface BaccaratRound {
  id: string;
  bets: Record<BaccaratBetKey, number>;
  totalStake: number;
  playerHand: BaccaratCard[];
  bankerHand: BaccaratCard[];
  playerTotal: number;
  bankerTotal: number;
  outcome: BaccaratOutcome;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface BaccaratResult {
  kind: 'win' | 'push' | 'loss';
  totalStake: number;
  payout: number;
  outcome: BaccaratOutcome;
  playerTotal: number;
  bankerTotal: number;
  winningBets: { key: BaccaratBetKey; stake: number; payout: number }[];
}
