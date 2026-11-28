import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { VIDEOPOKER_THEME } from '../theme';
import type { HandRank, VideopokerCard, VideopokerRound, VideopokerSuit } from '../types';
import { HAND_SIZE, evaluateHand, freshDeck } from '../utils/videopoker';

export interface FairCard {
  rank: number;
  suit: VideopokerSuit;
}

/** What the video poker frame needs to redraw a hand. */
export interface VideopokerFairResult {
  initialHand: FairCard[];
  finalHand: FairCard[];
  holds: boolean[];
  handRank: HandRank;
}

export const VIDEOPOKER_GAME_ID = 'videopoker';
export const VIDEOPOKER_GAME_NAME = 'Video Poker';

const strip = (c: VideopokerCard): FairCard => ({ rank: c.rank, suit: c.suit });
export const toVideopokerCards = (cards: FairCard[]): VideopokerCard[] =>
  cards.map((c, i) => ({ id: `${c.suit}-${c.rank}-${i}`, ...c }));

export const videopokerFair = registerFairGame<VideopokerFairResult>({
  id: VIDEOPOKER_GAME_ID,
  name: VIDEOPOKER_GAME_NAME,
  theme: VIDEOPOKER_THEME,
  Frame: lazy(() => import('./VideopokerFairFrame').then((m) => ({ default: m.VideopokerFairFrame }))),
  // Shuffle the deck from the seeds, deal five, then replace the cards that were not held.
  verify: (random, base) => {
    const deck = freshDeck(random);
    const holds = base?.holds ?? [false, false, false, false, false];
    const initial = deck.slice(0, HAND_SIZE);
    const final = initial.slice();
    let cursor = HAND_SIZE;
    for (let i = 0; i < HAND_SIZE; i += 1) {
      if (!holds[i]) final[i] = deck[cursor++]!;
    }
    return {
      initialHand: initial.map(strip),
      finalHand: final.map(strip),
      holds: [...holds],
      handRank: evaluateHand(final),
    };
  },
  fingerprint: (r) => [...r.initialHand, ...r.finalHand].map((c) => `${c.rank}${c.suit[0]}`).join(','),
  describe: (r) => `${r.holds.filter(Boolean).length} held`,
});

export const videopokerResultOf = (r: VideopokerRound): VideopokerFairResult => ({
  initialHand: r.initialHand.map(strip),
  finalHand: r.finalHand.map(strip),
  holds: [...r.holds],
  handRank: r.handRank,
});

export function videopokerRoundSnapshot(r: VideopokerRound): FairRoundSnapshot<VideopokerFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: (r.serverSeed ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: VIDEOPOKER_GAME_ID,
    gameName: VIDEOPOKER_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: videopokerResultOf(r),
    seeds,
  }));
}
