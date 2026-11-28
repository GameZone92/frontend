export type RpsMove = 'rock' | 'paper' | 'scissors';

export type RpsOutcome = 'win' | 'draw' | 'loss';

/** `revealing` = a move is in, the opponent's card is turning over. */
export type RpsStatus = 'idle' | 'playing' | 'revealing';

/** One throw of a run: both hands and how it went for the player. */
export interface RpsThrow {
  player: RpsMove;
  opponent: RpsMove;
  outcome: RpsOutcome;
}

export interface RpsRound {
  id: string;
  bet: number;
  wins: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  timestamp: number;
  throws: RpsThrow[];
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  /** `server` for runs settled by the backend, `local` for demo runs. */
  source?: 'server' | 'local';
}

export interface RpsResult {
  /** Id of the settled run (keys the result toast and sound). */
  id: string;
  kind: 'win' | 'loss';
  /** Payout on a win, the stake on a loss. */
  amount: number;
  multiplier: number;
  wins: number;
}
