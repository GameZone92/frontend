import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { TEEN_PATTI_THEME } from '../theme';
import type {
  TeenPattiBets,
  TeenPattiCard,
  TeenPattiOutcome,
  TeenPattiRound,
  TeenPattiSuit,
} from '../types';
import { BET_KEYS, BET_LABEL, EMPTY_BETS, dealHands, freshDeck, outcomeOf } from '../utils/teenPatti';

export interface FairCard {
  rank: number;
  suit: TeenPattiSuit;
}

/** What the teen patti frame needs to redraw a round. */
export interface TeenPattiFairResult extends TeenPattiOutcome {
  handA: FairCard[];
  handB: FairCard[];
  bets: TeenPattiBets;
}

export const TEEN_PATTI_GAME_ID = 'teen-patti';
export const TEEN_PATTI_GAME_NAME = 'Teen Patti';

const strip = (c: TeenPattiCard): FairCard => ({ rank: c.rank, suit: c.suit });
export const toTeenPattiCards = (cards: FairCard[]): TeenPattiCard[] =>
  cards.map((c, i) => ({ id: `${c.suit}-${c.rank}-${i}`, ...c }));

export const teenPattiFair = registerFairGame<TeenPattiFairResult>({
  id: TEEN_PATTI_GAME_ID,
  name: TEEN_PATTI_GAME_NAME,
  theme: TEEN_PATTI_THEME,
  Frame: lazy(() => import('./TeenPattiFairFrame').then((m) => ({ default: m.TeenPattiFairFrame }))),
  // Shuffle the deck from the seeds and deal three cards each, A first.
  verify: (random, base) => {
    const { handA, handB } = dealHands(freshDeck(random));
    return {
      handA: handA.map(strip),
      handB: handB.map(strip),
      bets: base?.bets ?? EMPTY_BETS,
      ...outcomeOf(handA, handB),
    };
  },
  fingerprint: (r) => [...r.handA, ...r.handB].map((c) => `${c.rank}${c.suit[0]}`).join(','),
  describe: (r) =>
    BET_KEYS.filter((k) => (r.bets[k] ?? 0) > 0)
      .map((k) => `${BET_LABEL[k]} $${r.bets[k]}`)
      .join(' · ') || 'no stake',
});

export const teenPattiResultOf = (r: TeenPattiRound): TeenPattiFairResult => ({
  handA: r.handA.map(strip),
  handB: r.handB.map(strip),
  bets: { ...r.bets },
  winner: r.winner,
  rankA: r.rankA,
  rankB: r.rankB,
  bonus: r.bonus,
});

export function teenPattiRoundSnapshot(r: TeenPattiRound): FairRoundSnapshot<TeenPattiFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'local' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: TEEN_PATTI_GAME_ID,
    gameName: TEEN_PATTI_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: teenPattiResultOf(r),
    seeds,
  }));
}
