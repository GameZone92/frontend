export type DoubleColor = 'red' | 'green' | 'black';

export type DoubleStatus = 'idle' | 'betting' | 'rolling' | 'resolved';

export interface DoubleRound {
  id: string;
  bet: number;
  pickColor: DoubleColor;
  rolledNumber: number;
  rolledColor: DoubleColor;
  outcome: 'win' | 'loss';
  multiplier: number;
  payout: number;
  timestamp: number;
  /** Seeds from the server round, when the history row carries them. */
  fairSeeds?: {
    clientSeed: string;
    serverSeedHash: string;
    serverSeed: string | null;
    nonce: number;
  };
}

export interface DoubleResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  rolledNumber: number;
  rolledColor: DoubleColor;
  pickColor: DoubleColor;
}

export interface DoubleLiveBet {
  id: string;
  name: string;
  avatarBg?: string;
  isUser: boolean;
  color: DoubleColor;
  amount: number;
  status: 'pending' | 'won' | 'lost';
  multiplier: number;
  payout: number;
  timestamp: number;
}

export interface DoubleRecentSpin {
  id: string;
  winningNumber: number;
  winningColor: DoubleColor;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  timestamp: number;
}

