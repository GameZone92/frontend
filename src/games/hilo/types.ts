export type HiloStatus = 'idle' | 'playing';

export type HiloSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type HiloPick = 'higher' | 'lower';

export interface HiloCard {
  id: string;
  rank: number;
  suit: HiloSuit;
}

export interface HiloOption {
  action: 'HIGHER' | 'LOWER';
  label: string;
  winChance: number;
  multiplier: number;
  isAvailable: boolean;
}

/** One card of a round's trail, with the side called on it (when known). */
export interface HiloFairDraw {
  rank: number;
  suit: HiloSuit;
  kind: HiloDrawKind;
  pick?: HiloPick;
}

export interface HiloRound {
  id: string;
  bet: number;
  steps: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  /** The cards of the round in order (rounds recorded before this field lack it). */
  draws?: HiloFairDraw[];
  serverSeedHash?: string;
  serverSeed?: string | null;
  clientSeed?: string;
  nonce?: number;
}


export interface HiloResult {
  kind: 'win' | 'loss';
  amount: number;
  multiplier: number;
  steps: number;
}

export type HiloDrawKind = 'start' | 'win' | 'loss' | 'skip';

export interface HiloDraw {
  id: string;
  card: HiloCard;
  kind: HiloDrawKind;
}

