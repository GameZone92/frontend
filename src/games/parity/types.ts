export type ParityColor = 'green' | 'violet' | 'red';
export type ParityNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type ParitySize = 'big' | 'small';

export type ParityBetType = ParityColor | ParitySize | ParityNumber;

export type ParityBets = Partial<Record<ParityBetType, number>>;

export type ParityStatus = 'betting' | 'locked' | 'revealing' | 'settled';

export interface ParityWinningBetDetail {
  betType: ParityBetType;
  stake: number;
  multiplier: number;
  payout: number;
}

export interface ParityRoundResult {
  kind: 'win' | 'loss' | 'push';
  winningNumber: number;
  winningColors: ParityColor[];
  size: ParitySize;
  totalStake: number;
  totalPayout: number;
  netProfit: number;
  winningBets: ParityWinningBetDetail[];
}

export interface ParityTableBet {
  id: string;
  userId: string;
  name: string;
  avatarSeed: number;
  isYou: boolean;
  betType: ParityBetType;
  amount: number;
  payout: number | null;
  status: 'betting' | 'win' | 'loss';
}

export interface ParityRoadItem {
  id: string;
  periodId: string;
  periodSeq: number;
  number: number;
  colors: ParityColor[];
  size: ParitySize;
}

export interface ParityRound {
  id: string;
  periodId: string;
  timestamp: number;
  bets: ParityBets;
  totalStake: number;
  winningNumber: number;
  winningColors: ParityColor[];
  size: ParitySize;
  payout: number;
  multiplier: number;
  outcome: 'win' | 'loss' | 'push';
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

