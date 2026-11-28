export type HashDiceMode = 'under' | 'over';
export type HashDiceStatus = 'idle' | 'rolling';

export interface HashDiceResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  roll: number;
  rollFormatted: string;
  target: number;
  mode: HashDiceMode;
  hash: string;
}

export interface RecentRoll {
  id: string;
  roll: number;
  rollFormatted: string;
  multiplier: number;
  won: boolean;
  hash: string;
  bet?: number;
  payout?: number;
  target?: number;
  mode?: HashDiceMode;
  chance?: number;
  timestamp?: number;
  betId?: string;
  clientSeed?: string;
  nonce?: number;
  serverSeedHash?: string;
}

export interface HashDiceRound {
  id: string;
  bet: number;
  target: number;
  mode: HashDiceMode;
  roll: number;
  rollFormatted: string;
  outcome: 'win' | 'loss';
  multiplier: number;
  payout: number;
  hash: string;
  timestamp: number;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

