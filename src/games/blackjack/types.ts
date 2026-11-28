export type BlackjackStatus = 'idle' | 'player-turn' | 'dealer-turn';

export type BlackjackSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface BlackjackCard {
  id: string;
  rank: number;
  suit: BlackjackSuit;
}

export type BlackjackOutcome =
  | 'player-blackjack'
  | 'player-win'
  | 'push'
  | 'dealer-win'
  | 'player-bust'
  | 'dealer-bust';

export interface BlackjackRound {
  id: string;
  bet: number;
  doubled: boolean;
  playerHand: BlackjackCard[];
  dealerHand: BlackjackCard[];
  playerTotal: number;
  dealerTotal: number;
  outcome: BlackjackOutcome;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface BlackjackResult {
  kind: 'win' | 'push' | 'loss';
  amount: number;
  stake: number;
  outcome: BlackjackOutcome;
  playerTotal: number;
  dealerTotal: number;
}
