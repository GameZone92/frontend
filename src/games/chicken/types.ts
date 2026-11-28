export type ChickenDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ChickenStatus = 'idle' | 'playing' | 'busted' | 'cashed_out';

export interface ChickenLane {
  index: number;
  multiplier: number;
  winChance: number;
  isHazard: boolean;
  carColor?: 'red' | 'yellow' | 'blue' | 'purple';
  revealed: boolean;
}

export interface ChickenRound {
  id: string;
  bet: number;
  difficulty: ChickenDifficulty;
  lanesCleared: number;
  totalLanes: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface ChickenResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  lanesCleared: number;
  totalLanes: number;
}
