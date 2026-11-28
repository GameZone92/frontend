export type DiceMode = 'under' | 'over';
export type DiceStatus = 'idle' | 'rolling';

export interface DiceRound {
  id: string;
  bet: number;
  target: number;
  mode: DiceMode;
  roll: number;
  outcome: 'win' | 'loss';
  multiplier: number;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface DiceResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  roll: number;
  target: number;
  mode: DiceMode;
}
