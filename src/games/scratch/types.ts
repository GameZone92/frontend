export type ScratchSymbol =
  | 'cherry'
  | 'lemon'
  | 'bell'
  | 'star'
  | 'gem'
  | 'crown'
  | 'diamond';

export type ScratchStatus = 'idle' | 'scratching' | 'resolved';

export interface ScratchCell {
  symbol: ScratchSymbol;
  revealed: boolean;
}

export interface ScratchRound {
  id: string;
  bet: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  winSymbol: ScratchSymbol | null;
  timestamp: number;
  /** The nine symbols of the card, in grid order (rounds recorded before this field lack it). */
  cells?: ScratchSymbol[];
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface ScratchResult {
  kind: 'win' | 'loss';
  bet: number;
  payout: number;
  multiplier: number;
  winSymbol: ScratchSymbol | null;
}
