export type TwistSymbol = 'emerald' | 'amber' | 'amethyst' | 'neutral' | 'dark_gem';

export interface TwistRingLevels {
  emerald: number;  // Inner ring: 0 to 4 [1.6X, 5.0X, 10.5X, +7.5X]
  amber: number;    // Middle ring: 0 to 6 [2.5X, 8.0X, 16.5X, 28.5X, 45.0X, +21.0X]
  amethyst: number; // Outer ring: 0 to 8 [4.0X, 13.0X, 28.5X, 53.0X, 88.0X, 137.5X, 205.0X, BONUS]
}

export interface MultiplierPill {
  id: string;
  label: string;
  isWin: boolean;
  tone?: 'win' | 'loss' | 'neutral' | 'gold';
}

export type TwistGameStatus = 'idle' | 'spinning' | 'active' | 'cashing_out' | 'settled';

export interface TwistRoundResult {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier?: number;
  symbol?: TwistSymbol;
  hitMultiplier?: number;
  cashoutMultiplier: number;
  progressMultiplier?: number;
  /** For skull (dark_gem) rounds: how much total multiplier was removed by the skull hit. */
  removedMultiplier?: number;
  payout: number;
  outcome: 'win' | 'loss';
  spinsCount: number;
  symbolHistory: TwistSymbol[];
  finalLevels: TwistRingLevels;
  timestamp: number;
  status?: TwistGameStatus;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface TwistFairResult {
  clientSeed: string;
  serverSeed: string;
  nonce: number;
  spins: {
    symbol: TwistSymbol;
    float: number;
  }[];
  totalSpins: number;
  spinsCount?: number;
  steps?: any[];
  finalLevels: TwistRingLevels;
  totalMultiplier: number;
  hitMultiplier?: number;
  cashoutMultiplier?: number;
  symbol?: TwistSymbol;
  outcome?: 'win' | 'loss';
  status?: TwistGameStatus;
  bet?: number;
  payout?: number;
}
