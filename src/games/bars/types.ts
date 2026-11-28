export type BarsDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type BarsStatus = 'idle' | 'rolling' | 'settled';

export type BarsOutcome = 'win' | 'loss';

export interface BarTileData {
  index: number;
  multiplier: number;
  isRevealed: boolean;
  isSelected: boolean;
  isWinning: boolean;
}

export interface BarsResult {
  payout: number;
  multiplier: number;
  outcome: BarsOutcome;
  selectedIndices: number[];
  revealedMultipliers: number[];
  allMultipliers: number[];
  difficulty: BarsDifficulty;
  houseEdge?: number;
}

export interface BarsRound {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier: number;
  payout: number;
  outcome: BarsOutcome;
  difficulty: BarsDifficulty;
  houseEdge?: number;
  selectedIndices: number[];
  allMultipliers: number[];
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}
