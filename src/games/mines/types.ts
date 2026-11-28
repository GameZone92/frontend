export type MinesStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface MinesRound {
  id: string;
  bet: number;
  mineCount: number;
  picks: number;
  outcome: 'win' | 'loss';
  multiplier: number;
  payout: number;
  timestamp: number;
  /** Layout of the round when known (server history rows carry it). */
  mines?: number[];
  revealed?: number[];
  detonatedAt?: number | null;
  /** Seeds from the server history record, when it carries them. */
  fairSeeds?: {
    clientSeed: string;
    serverSeedHash: string;
    serverSeed: string | null;
    nonce: number;
  };
}

export interface MinesResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  picks: number;
  mines: number;
  roundId?: string;
}
