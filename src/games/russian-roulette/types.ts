/** Who pulls the trigger: the enemy (on himself) or you (on yourself). */
export type Shooter = 'enemy' | 'player';

/**
 * `idle`: no round in progress.
 * `ready`: a round is running and it is your move (Fire, or Switch once allowed).
 * `spinning`: the shooter has the gun and the cylinder turns.
 * `firing`: the cylinder has stopped and the hammer falls (bang or click).
 */
export type RouletteStatus = 'idle' | 'ready' | 'spinning' | 'firing';

/** One resolved shot of a round: who pulled the trigger and whether the chamber was loaded. */
export interface ShotMark {
  shooter: Shooter;
  fired: boolean;
}

/**
 * A finished round: one bet, played out on one cylinder. Shot `i` used chamber
 * `i`; the last shot is the one that fired (you were hit, or the enemy was).
 */
export interface RouletteRound {
  id: string;
  bet: number;
  bullets: number;
  /** The six chambers in firing order, `true` = loaded. Drawn when the bet is placed. */
  layout: boolean[];
  /** Who pulled the trigger, shot by shot. */
  shooters: Shooter[];
  /** `win` when the enemy was shot, `loss` when you were. */
  outcome: 'win' | 'loss';
  /** Banked multiplier paid on a win, 0 on a loss. */
  multiplier: number;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  /** `server`: settled by the backend (signed in). `local`: drawn locally (demo). */
  source?: 'server' | 'local';
}

/** The shot on screen (kept after the round ends, until the next bet). */
export interface RouletteShot {
  /** Bumped every shot, keys the animations. */
  key: number;
  shooter: Shooter;
  chamber: number;
  fired: boolean;
}

export interface RouletteResult {
  id: string;
  kind: 'win' | 'loss';
  /** Payout on a win, the stake on a loss. */
  amount: number;
  /** Multiplier paid, or the one that was on the table when you were hit. */
  multiplier: number;
  bullets: number;
  /** Shots fired in the round, both sides. */
  shots: number;
}
