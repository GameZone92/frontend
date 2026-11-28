export type DrillShape = 'diamond' | 'circle' | 'triangle';

export type DrillId = 'cyan_diamond' | 'yellow_circle' | 'green_triangle';

export interface DrillConfig {
  id: DrillId;
  name: string;
  shape: DrillShape;
  color: string;
  accentClass: string;
  glowColor: string;
  borderClass: string;
  bgClass: string;
  bgPillClass?: string;
  symbol: string;
}

export type DrillStatus = 'idle' | 'drilling' | 'settled';

export interface DrillProgress {
  currentMultiplier: number;
  depthPercent: number; // 0 to 100
  isCrashed: boolean;
  hasReachedTarget: boolean;
}

export interface DrillOutcome {
  drillId: DrillId;
  crashMultiplier: number;
  reachedTarget: boolean;
}

export interface DrillRound {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier: number;
  target: number;
  chosenDrill: DrillId;
  outcomes: Record<DrillId, number>; // crash multiplier per drill
  chosenMultiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}

export interface DrillResult {
  outcome: 'win' | 'loss';
  amount: number;
  target: number;
  chosenDrill: DrillId;
  chosenMultiplier: number;
  payout: number;
}
