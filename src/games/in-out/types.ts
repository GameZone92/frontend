import type { PlayingCardSuit } from '../core/ui/PlayingCard';

export type InOutSide = 'in' | 'out';

export type InOutRangeBet = '1-5' | '6-10' | '11-15' | '16-25' | '26+';

export type InOutColorBet = 'red' | 'black';

export type InOutBetKey =
  | 'in'
  | 'out'
  | 'first-card'
  | `range-${InOutRangeBet}`
  | `color-${InOutColorBet}`;

export interface InOutCard {
  id: string;
  rank: string;
  suit: PlayingCardSuit;
  value: number; // 1 (A) to 13 (K)
}

export type InOutGameStatus = 'betting' | 'dealing' | 'settled';

export interface InOutWinningDetails {
  winningSide: InOutSide;
  matchingCard: InOutCard;
  totalCardsDealt: number;
  jokerCard: InOutCard;
  firstCardMatched: boolean;
  jokerColor: InOutColorBet;
  rangeWon: InOutRangeBet;
}

export interface InOutResult {
  kind: 'win' | 'loss' | 'push';
  payout: number;
  profit: number;
  totalStake: number;
  details: InOutWinningDetails;
}

export interface InOutRecentRound {
  id: string;
  winner: InOutSide;
  multiplier?: number;
  isWin?: boolean;
  jokerCard: InOutCard;
  matchingCard: InOutCard;
  cardCount: number;
  timestamp: number;
}

export interface InOutHistoryEntry {
  id: string;
  time: string;
  timestamp: number;
  gameId: 'in-out';
  betAmount: number;
  payout: number;
  profit: number;
  status: 'won' | 'lost';
  multiplier: number;
  rolledMultiplier: number;
  target: string;
  winner: InOutSide;
  joker: string;
  match: string;
  jokerCard?: InOutCard;
  matchingCard?: InOutCard;
  cardsCount: number;
  firstCardMatched?: boolean;
  rangeWon?: InOutRangeBet;
  jokerColor?: InOutColorBet;
  wonBets?: { key: InOutBetKey; amount: number; won: number }[];
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface InOutPlayerBet {
  id: string;
  name: string;
  avatar?: string;
  side: InOutSide | 'side-bet';
  amount: number;
  currencySymbol: string;
  isUser?: boolean;
}
