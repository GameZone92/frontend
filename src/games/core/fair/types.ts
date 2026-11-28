import type { ComponentType } from 'react';

import type { GameTheme } from '../theme';

/** Uniform random in [0, 1). Game generators accept one so a round can be replayed from seeds. */
export type FairRandom = () => number;

/** The seed pair and nonce a round was played with. */
export interface FairSeedInfo {
  clientSeed: string;
  /** SHA-256 of the server seed, shown while the pair is active. */
  serverSeedHash: string;
  /** Revealed server seed (null while the pair is still active / not disclosed by the server). */
  serverSeed: string | null;
  /** Bet number within the pair (0-based). */
  nonce: number;
  /** Where the seeds came from: the server's response or the local pair store. */
  source: 'server' | 'local';
}

export type FairOutcome = 'win' | 'loss' | 'push';

/**
 * Everything needed to show one round again: the money line, the seeds and the
 * game-specific `result` payload a `FairGameDefinition.Frame` can draw as one
 * static picture.
 */
export interface FairRoundSnapshot<R = unknown> {
  /** Round / bet id as the game knows it (backend id or local uid). */
  id: string;
  /** Short, user-facing bet id derived from `id`. */
  betId: string;
  gameId: string;
  gameName: string;
  placedBy: string | null;
  placedAt: number;
  bet: number;
  multiplier: number;
  payout: number;
  outcome: FairOutcome;
  seeds: FairSeedInfo | null;
  result: R;
  /** False when the result was rebuilt from a history row that lacks the full layout. */
  complete: boolean;
}

export interface FairFrameProps<R = unknown> {
  snapshot: FairRoundSnapshot<R>;
}

/**
 * What a game contributes to the provably-fair kit. Registered from the game's
 * `fair/index.ts` (imported by its `index.ts`), so every installed game appears
 * in the verifier's game list.
 */
export interface FairGameDefinition<R = unknown> {
  id: string;
  name: string;
  theme?: GameTheme;
  /** Static picture of a round (rendered inside the flat skin). */
  Frame: ComponentType<FairFrameProps<R>>;
  /**
   * Replays the round from seeds. `base` is the result being verified (its
   * player choices are kept: picks, holds, bets …) or null when the verifier
   * runs for a game other than the snapshot's (defaults are used then).
   */
  verify: (random: FairRandom, base: R | null) => R;
  /** Canonical string of the chance-driven part of a result (used to compare original vs verified). */
  fingerprint: (result: R) => string;
  /** Short, human description of the inputs used (e.g. "3 mines · tiles 1, 7, 12"). */
  describe?: (result: R) => string;
}
