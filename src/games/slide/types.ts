export type SlideStatus = 'idle' | 'countdown' | 'sliding' | 'resolved';

export type MultiplierTier = 'slate' | 'green' | 'purple' | 'gold';

export interface SlideCardData {
  id: string;
  multiplier: number;
  tier: MultiplierTier;
}

export interface SlideResult {
  kind: 'win' | 'loss';
  target: number;
  rolled: number;
  payout: number;
  profit: number;
}

export interface SlideRound {
  id: string;
  bet: number;
  target: number;
  rolled: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface SlidePlayerBet {
  id: string;
  name: string;
  isHidden?: boolean;
  currency: 'INR' | 'USD' | 'USDT';
  currencySymbol: string;
  bet: number;
  target: number;
  won?: boolean;
  payout?: number;
  isUser?: boolean;
}
