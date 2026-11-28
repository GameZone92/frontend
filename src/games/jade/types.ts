import type { UnifiedRound } from '../core/types';

export type JadeGrade = 'stone' | 'garnet' | 'amethyst' | 'topaz' | 'jade';

export interface JadeGem {
  id: JadeGrade;
  name: string;
  multiplier: number;
  chance: number;
  color: string;
  glowColor: string;
}

/** `feeding`: the belt carries the cut stone off and brings the next one in. */
export type JadeStatus = 'idle' | 'feeding' | 'cutting' | 'revealed';

export interface JadeStoneData {
  id: string;
  bet: number;
  gem: JadeGem;
  multiplier: number;
  payout: number;
  timestamp: number;
}

export interface JadeCutHistoryItem {
  id: string;
  multiplier: number;
  gem: JadeGrade;
  timestamp: number;
}

export interface JadeRound extends UnifiedRound {
  gem: JadeGrade;
  batchCount: number;
}
