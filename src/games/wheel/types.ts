export type WheelRisk = 'low' | 'medium' | 'high';
export type WheelSegments = 10 | 20 | 30 | 40 | 50;
export type WheelStatus = 'idle' | 'spinning';

export interface WheelRound {
  id: string;
  bet: number;
  segments: WheelSegments;
  risk: WheelRisk;
  segment: number;
  multiplier: number;
  payout: number;
  outcome: 'win' | 'loss';
  timestamp: number;
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}

export interface WheelResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  segment: number;
}
