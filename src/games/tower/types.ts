export type TowerStatus = 'idle' | 'playing';

export type TowerDifficulty = 'easy' | 'medium' | 'hard' | 'master';

export interface TowerRow {
  mines: number[];
  picked: number | null;
}

export interface TowerRound {
  id: string;
  bet: number;
  difficulty: TowerDifficulty;
  rowsCleared: number;
  totalRows: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  /** Layout and picks of the round (rounds recorded before this field lack it). */
  rows?: TowerRow[];
  /** Row the player hit a trap on (losses only). */
  detonatedAt?: number | null;
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}

export interface TowerResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  rowsCleared: number;
  totalRows: number;
}
