export type CoinflipStatus = 'idle' | 'playing' | 'flipping';

export type CoinSide = 'heads' | 'tails';

export interface CoinflipFlip {
  pick: CoinSide;
  result: CoinSide;
}

export interface CoinflipRound {
  id: string;
  bet: number;
  steps: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  /** Every flip of the streak, in order (rounds recorded before this field lack it). */
  flips?: CoinflipFlip[];
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface CoinflipResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  steps: number;
}
