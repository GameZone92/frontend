export type PlinkoRisk = 'low' | 'medium' | 'high';

export type PlinkoStatus = 'idle' | 'dropping';

export interface PlinkoRound {
  id: string;
  bet: number;
  rows: number;
  risk: PlinkoRisk;
  slotIndex: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface PlinkoResult {
  kind: 'win' | 'loss';
  bet: number;
  multiplier: number;
  payout: number;
  slotIndex: number;
  rows: number;
  risk: PlinkoRisk;
}

export interface PlinkoDropContext {
  roundId?: string;
  bet: number;
  rows: number;
  risk: PlinkoRisk;
  backendPath?: ('L' | 'R')[];
  backendSlot?: number;
  backendMultiplier?: number;
  backendPayout?: number;
  serverBalance?: number;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  /** Seeded float source of the drop (see core/fair); Math.random when absent. */
  random?: () => number;
  /** Seeds the drop was made with, carried to the settled round. */
  seeds?: {
    clientSeed: string;
    serverSeedHash: string;
    serverSeed: string | null;
    nonce: number;
    source: 'server' | 'local';
  } | null;
}

