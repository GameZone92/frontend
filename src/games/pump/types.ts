import type { FairSeedInfo } from '../core/fair';

export type PumpDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type PumpStatus =
  | 'idle'
  | 'pumping'
  | 'active'
  | 'burst'
  | 'cashed_out'
  | 'settling'
  | 'completed';

export interface PumpStepInfo {
  step: number;
  multiplier: number;
  survivalProbability: number;
  burstProbability: number;
}

export interface DifficultyConfig {
  id: PumpDifficulty;
  name: string;
  tag: string;
  color: string;
  accentGradient: string;
  maxPumps: number;
  maxMultiplier: number;
  description: string;
  ladder: number[];
}

export interface PumpRound {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  difficulty: PumpDifficulty;
  pumpsCompleted: number;
  maxSteps?: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  burstStep?: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  fairSeeds?: FairSeedInfo;
}

export interface PumpResult {
  outcome: 'win' | 'loss';
  multiplier: number;
  payout: number;
  pumps: number;
  burstStep?: number;
  roundId?: string;
}
