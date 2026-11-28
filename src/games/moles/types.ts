import type { UnifiedRound } from '../core/types';

export type MolesStatus = 'ready' | 'playing' | 'won' | 'lost';

export interface MolesStep {
  step: number;
  pickedHole: number;
  outcome: 'win' | 'loss';
  moleHoles: number[];
  multiplier: number;
}

export interface MolesRound extends UnifiedRound {
  moleCount: number;
  pickedHole: number;
  moleHoles: number[];
  streak?: number;
  steps?: MolesStep[];
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface MolesLastResult {
  outcome: 'win' | 'loss';
  amount: number;
  multiplier: number;
  streak: number;
  bet: number;
  moleCount: number;
  pickedHole: number;
  roundId: string;
}
