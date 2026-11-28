export type StellarRushDifficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export type StellarRushStatus =
  | 'idle'
  | 'launching'
  | 'orbiting'
  | 'travelling'
  | 'crashed'
  | 'cashed_out';

export type PlanetVisualTheme =
  | 'cyan_craters'
  | 'red_craters'
  | 'gold_rings'
  | 'cyan_gas'
  | 'emerald_biosphere'
  | 'orange_jupiter'
  | 'purple_alien'
  | 'neon_pulsar'
  | 'golden_sol'
  | 'earth_home';

export interface PlanetData {
  step: number;
  name: string;
  multiplier: number;
  theme: PlanetVisualTheme;
  description: string;
}

export interface AsteroidParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  trailLength: number;
  opacity: number;
}

export interface StellarRushRoundResult {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  difficulty: StellarRushDifficulty;
  stepsCompleted: number;
  finalMultiplier: number;
  payout: number;
  outcome: 'win' | 'loss';
  crashedAtStep: number | null;
  cashedOutAtStep: number | null;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface DifficultyConfig {
  name: string;
  tag: string;
  color: string;
  survivalRate: number; // e.g. 0.88 for easy, 0.77 for medium
  description: string;
  maxPlanets: number;
}

export interface AutoConfig {
  enabled: boolean;
  totalBets: number;
  betsRemaining: number;
  autoCashoutMultiplier: number; // e.g. 1.69x
  stopOnProfit: number;
  stopOnLoss: number;
  onWinAction: 'reset' | 'increase';
  onWinPercent: number;
  onLossAction: 'reset' | 'increase';
  onLossPercent: number;
  startingBalance: number;
}

