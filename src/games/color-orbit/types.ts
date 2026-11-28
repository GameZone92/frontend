/** `idle`: the stakes can change and the last result shows. `spinning`: a bet is in and the ring turns. */
export type ColorOrbitStatus = 'idle' | 'spinning';

export type ColorOrbitColor = 'blue' | 'pink' | 'gold' | 'pearl';

export type ColorOrbitBets = Record<ColorOrbitColor, number>;

export interface ColorOrbitRound {
  id: string;
  bets: ColorOrbitBets;
  totalStake: number;
  /** The bead that stopped at the pointer (0-based, clockwise around the ring). */
  bead: number;
  color: ColorOrbitColor;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface ColorOrbitResult {
  kind: 'win' | 'push' | 'loss';
  bead: number;
  color: ColorOrbitColor;
  totalStake: number;
  payout: number;
}
