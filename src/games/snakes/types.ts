import type { UnifiedRound } from '../core/types';

export type SnakesDifficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type SnakesStatus =
  | 'idle'
  | 'rolling'
  | 'stepping'
  | 'playing'
  | 'settling'
  | 'settled';

export interface SnakesTile {
  index: number;
  type: 'start' | 'multiplier' | 'snake';
  multiplier: number;
  diceSum: number;
  chanceWays: number;
  revealed: boolean;
  hitCount: number;
}

export interface SnakesRoll {
  rollNumber: number;
  dice: [number, number];
  sum: number;
  fromPosition: number;
  toPosition: number;
  landedType: 'multiplier' | 'snake' | 'start';
  tileMultiplier: number;
  accumulatedMultiplier: number;
  payout: number;
}

export interface SnakesRound extends UnifiedRound {
  difficulty: SnakesDifficulty;
  rollsCount: number;
  totalRolls: number;
  finalPosition: number;
  reason: 'cashout' | 'bitten' | 'max_rolls';
  rolls: SnakesRoll[];
  snakePositions: number[];
}

export interface SnakesResult {
  outcome: 'win' | 'loss';
  payout: number;
  multiplier: number;
  rollsCompleted: number;
  finalPosition: number;
  reason: 'cashout' | 'bitten' | 'max_rolls';
}

export interface DifficultyConfig {
  key: SnakesDifficulty;
  label: string;
  snakeCount: number;
  multiplierRange: [number, number];
  color: string;
  badge: string;
  description: string;
}
