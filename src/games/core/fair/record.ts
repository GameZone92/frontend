import { getPlatform, isDemoSession } from '../platform';
import { finishFairRound, markFairRoundActive } from './activeRounds';
import { shortBetId } from './betId';
import { createFairRandom } from './engine';
import { useFairRoundStore } from './roundStore';
import { activeLocalServerSeedFor, useFairSeedStore } from './seedStore';
import type { FairOutcome, FairRandom, FairRoundSnapshot, FairSeedInfo } from './types';



export interface FairRoundContext {
  seeds: FairSeedInfo;
  /** Float source for this round, seeded with the pair above. */
  random: FairRandom;
}

/**
 * Starts a locally resolved round of `gameId`: marks it in progress (which
 * blocks seed rotation), claims the next nonce of the active pair and returns
 * the seeded float source the game must draw all of its randomness from.
 * The round ends with `recordFairRound` (or `abandonFairRound`).
 */
export function beginFairRound(gameId: string): FairRoundContext {
  markFairRoundActive(gameId);
  const seeds = useFairSeedStore.getState().consumeNonce();
  const serverSeed = activeLocalServerSeedFor(seeds.serverSeedHash);
  if (!serverSeed) throw new Error('Provably fair: the active local seed pair is unavailable.');
  const random = createFairRandom({ serverSeed, clientSeed: seeds.clientSeed, nonce: seeds.nonce });
  return { seeds, random };
}

/**
 * Marks a server round of `gameId` as in progress (from the moment the server
 * accepted the bet). Its history row stays hidden and seed rotation is blocked
 * until `recordFairRound` / `abandonFairRound` is called with the same id.
 */
export function beginServerFairRound(gameId: string, roundId?: string | null): void {
  markFairRoundActive(gameId, roundId ?? null);
}

/** Ends a round that will never be recorded (request failed, store reset). */
export function abandonFairRound(gameId: string, roundId?: string | null): void {
  finishFairRound(gameId, roundId ?? null);
}

export interface RecordFairRoundInput<R> {
  gameId: string;
  gameName: string;
  /** Round / bet id as the game knows it. */
  id: string;
  bet: number;
  multiplier: number;
  payout: number;
  outcome: FairOutcome;
  timestamp?: number;
  result: R;
  /**
   * Seeds the round was played with: `beginFairRound().seeds` for a local
   * round, `serverSeedsOf(payload)` for a server round. Null when the server
   * did not disclose any (the round is then shown as not verifiable).
   */
  seeds: FairSeedInfo | null;
  complete?: boolean;
}

/**
 * Settles a round: ends it (unblocking rotation, showing its history row),
 * stores its snapshot locally and posts the same payload to the server. Call
 * it exactly once per round, from the game's store, when the round settles.
 */
export function recordFairRound<R>(input: RecordFairRoundInput<R>): FairRoundSnapshot<R> {
  const platform = getPlatform();
  const snapshot: FairRoundSnapshot<R> = {
    id: input.id,
    betId: shortBetId(input.id),
    gameId: input.gameId,
    gameName: input.gameName,
    placedBy: platform.session.getUserName?.() ?? null,
    placedAt: input.timestamp ?? Date.now(),
    bet: input.bet,
    multiplier: input.multiplier,
    payout: input.payout,
    outcome: input.outcome,
    seeds: input.seeds,
    result: input.result,
    complete: input.complete ?? true,
  };
  // Demo rounds are never kept: no local snapshot, no server post, no history
  // row (the game stores skip pushing them into `history` too). They are
  // useless for provably-fair verification since no real bet was at stake.
  if (!isDemoSession()) {
    useFairRoundStore.getState().put(snapshot as FairRoundSnapshot);
  }
  finishFairRound(input.gameId, input.id);

  return snapshot;
}

export type SnapshotDraft<R> = Omit<FairRoundSnapshot<R>, 'betId' | 'placedBy' | 'seeds' | 'complete'> & {
  seeds?: FairSeedInfo | null;
  placedBy?: string | null;
  complete?: boolean;
};

/** Completes a draft into a snapshot (bet id, placed-by, defaults). */
export function makeSnapshot<R>(draft: SnapshotDraft<R>): FairRoundSnapshot<R> {
  return {
    ...draft,
    betId: shortBetId(draft.id),
    placedBy: draft.placedBy ?? getPlatform().session.getUserName?.() ?? null,
    seeds: draft.seeds ?? null,
    complete: draft.complete ?? true,
  };
}

/** The snapshot this browser recorded for a round id, if any. */
export function storedSnapshot<R>(id: string): FairRoundSnapshot<R> | undefined {
  return useFairRoundStore.getState().rounds[id] as FairRoundSnapshot<R> | undefined;
}

/**
 * Builds the snapshot for a history row: the stored one when this browser
 * recorded the round, otherwise one rebuilt from the row (`complete: false`
 * when the row lacks the full layout).
 */
export function snapshotForRow<R>(id: string, build: () => SnapshotDraft<R>): FairRoundSnapshot<R> {
  const existing = storedSnapshot<R>(id);
  if (existing) {
    const draft = build();
    if (draft.seeds) {
      if (!existing.seeds || (!existing.seeds.serverSeed && draft.seeds.serverSeed)) {
        existing.seeds = draft.seeds;
        useFairRoundStore.getState().put(existing as FairRoundSnapshot);
      }
    }
    return existing;
  }
  return makeSnapshot(build());
}
