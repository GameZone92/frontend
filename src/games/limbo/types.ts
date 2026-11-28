export type LimboStatus = 'idle' | 'rolling';

export interface LimboRound {
  id: string;
  bet: number;
  target: number;
  rolled: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}

export interface LimboResult {
  kind: 'win' | 'loss';
  amount: number;
  rolled: number;
  target: number;
}
