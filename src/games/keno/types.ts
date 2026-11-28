export type KenoStatus = 'idle' | 'drawing';

export type KenoRisk = 'low' | 'medium' | 'high';

export interface KenoRound {
  id: string;
  bet: number;
  risk: KenoRisk;
  picks: number[];
  drawn: number[];
  hits: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface KenoResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  hits: number;
  picksCount: number;
}
