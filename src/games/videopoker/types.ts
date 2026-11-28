export type VideopokerStatus = 'idle' | 'choosing';

export type VideopokerSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface VideopokerCard {
  id: string;
  rank: number;
  suit: VideopokerSuit;
}

export type HandRank =
  | 'royal-flush'
  | 'straight-flush'
  | 'four-kind'
  | 'full-house'
  | 'flush'
  | 'straight'
  | 'three-kind'
  | 'two-pair'
  | 'jacks-or-better'
  | 'nothing';

export interface VideopokerRound {
  id: string;
  bet: number;
  initialHand: VideopokerCard[];
  finalHand: VideopokerCard[];
  holds: boolean[];
  handRank: HandRank;
  multiplier: number;
  outcome: 'win' | 'push' | 'loss';
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface VideopokerResult {
  kind: 'win' | 'push' | 'loss';
  amount: number;
  multiplier: number;
  handRank: HandRank;
}
