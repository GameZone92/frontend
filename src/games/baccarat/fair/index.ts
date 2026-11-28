import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { BACCARAT_THEME } from '../theme';
import type { BaccaratBetKey, BaccaratCard, BaccaratOutcome, BaccaratRound, BaccaratSuit } from '../types';
import { freshDeck, playRound } from '../utils/baccarat';

export interface FairCard {
  rank: number;
  suit: BaccaratSuit;
}

/** What the baccarat frame needs to redraw a round. */
export interface BaccaratFairResult {
  playerHand: FairCard[];
  bankerHand: FairCard[];
  bets: Record<BaccaratBetKey, number>;
  outcome: BaccaratOutcome;
}

export const BACCARAT_GAME_ID = 'baccarat';
export const BACCARAT_GAME_NAME = 'Baccarat';

const strip = (c: BaccaratCard): FairCard => ({ rank: c.rank, suit: c.suit });
export const toBaccaratCards = (cards: FairCard[]): BaccaratCard[] =>
  cards.map((c, i) => ({ id: `${c.suit}-${c.rank}-${i}`, ...c }));

export const baccaratFair = registerFairGame<BaccaratFairResult>({
  id: BACCARAT_GAME_ID,
  name: BACCARAT_GAME_NAME,
  theme: BACCARAT_THEME,
  Frame: lazy(() => import('./BaccaratFairFrame').then((m) => ({ default: m.BaccaratFairFrame }))),
  // Shuffle the deck from the seeds and deal it by the punto banco rules.
  verify: (random, base) => {
    const { playerHand, bankerHand, outcome } = playRound(freshDeck(random));
    return {
      playerHand: playerHand.map(strip),
      bankerHand: bankerHand.map(strip),
      bets: base?.bets ?? { player: 0, banker: 0, tie: 0 },
      outcome,
    };
  },
  fingerprint: (r) => [...r.playerHand, ...r.bankerHand].map((c) => `${c.rank}${c.suit[0]}`).join(','),
  describe: (r) =>
    (['player', 'banker', 'tie'] as BaccaratBetKey[])
      .filter((k) => (r.bets[k] ?? 0) > 0)
      .map((k) => `${k} $${r.bets[k]}`)
      .join(' · ') || 'no stake',
});

export const baccaratResultOf = (r: BaccaratRound): BaccaratFairResult => ({
  playerHand: r.playerHand.map(strip),
  bankerHand: r.bankerHand.map(strip),
  bets: { ...r.bets },
  outcome: r.outcome,
});

export function baccaratRoundSnapshot(r: BaccaratRound): FairRoundSnapshot<BaccaratFairResult> {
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
    gameId: BACCARAT_GAME_ID,
    gameName: BACCARAT_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: baccaratResultOf(r),
    seeds,
  }));
}
