import type { UnifiedRound } from '../core/types';

export type DartsRisk = 'low' | 'medium' | 'high' | 'expert';
export type DartsStatus = 'idle' | 'throwing';

/** Where a dart landed. x / y are on the unit disc (board radius = 1, y down). */
export interface DartsThrow {
  id: string;
  risk: DartsRisk;
  x: number;
  y: number;
  /** Index into DARTS_RINGS[risk], 0 = bullseye. */
  ring: number;
  multiplier: number;
}

export interface DartsRound extends UnifiedRound {
  risk: DartsRisk;
  ring: number;
  x: number;
  y: number;
}

export interface DartsResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  ring: number;
  roundId: string;
}
