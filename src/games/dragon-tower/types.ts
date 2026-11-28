export type DragonTowerStatus = 'idle' | 'playing';

export type DragonTowerDifficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export interface DragonTowerRow {
  mines: number[];
  picked: number | null;
}

export interface DragonTowerRound {
  id: string;
  bet: number;
  difficulty: DragonTowerDifficulty;
  rowsCleared: number;
  totalRows: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  rows?: DragonTowerRow[];
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}

export interface DragonTowerResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  rowsCleared: number;
  totalRows: number;
}

