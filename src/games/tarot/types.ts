export type TarotDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type TarotGameStatus =
  | 'idle'
  | 'dealing'
  | 'flipping_middle'
  | 'flipping_left'
  | 'flipping_right'
  | 'settled';

export type ArcanaType = 'major' | 'minor';

export type MinorSuit = 'swords' | 'cups' | 'wands' | 'pentacles';

export interface TarotCardData {
  id: string;
  name: string;
  arcana: ArcanaType;
  roman?: string;
  suit?: MinorSuit;
  multiplier: number;
  isBust: boolean;
  themeColor: string;
}

export interface MultiplierPill {
  id: string;
  label: string;
  isWin: boolean;
}

export interface TarotRoundResult {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  difficulty: TarotDifficulty;
  leftCard: TarotCardData;
  middleCard: TarotCardData;
  rightCard: TarotCardData;
  finalMultiplier: number;
  payout: number;
  outcome: 'win' | 'loss';
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface TarotAutoBetConfig {
  enabled: boolean;
  totalBets: number;
  betsRemaining: number;
  onWinAction: 'reset' | 'increase';
  onWinPercent: number;
  onLossAction: 'reset' | 'increase';
  onLossPercent: number;
  stopOnProfit: number;
  stopOnLoss: number;
  startingBalance: number;
}

