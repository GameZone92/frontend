import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { FISH_PRAWN_CRAB_THEME } from '../theme';
import type { FishPrawnCrabBets, FishPrawnCrabDice, FishPrawnCrabRound } from '../types';
import { betLabel, drawDice, stakedBets } from '../utils/fishPrawnCrab';

/** What the fish prawn crab frame needs to redraw a round. */
export interface FishPrawnCrabFairResult {
  dice: FishPrawnCrabDice;
  bets: FishPrawnCrabBets;
}

export const FISH_PRAWN_CRAB_GAME_ID = 'fish-prawn-crab';
export const FISH_PRAWN_CRAB_GAME_NAME = 'Fish Prawn Crab';

export const fishPrawnCrabFair = registerFairGame<FishPrawnCrabFairResult>({
  id: FISH_PRAWN_CRAB_GAME_ID,
  name: FISH_PRAWN_CRAB_GAME_NAME,
  theme: FISH_PRAWN_CRAB_THEME,
  Frame: lazy(() => import('./FishPrawnCrabFairFrame').then((m) => ({ default: m.FishPrawnCrabFairFrame }))),
  // Draw the three dice from the seeds, as the store does.
  verify: (random, base) => ({ dice: drawDice(random), bets: base?.bets ?? {} }),
  fingerprint: (r) => r.dice.join(','),
  describe: (r) =>
    stakedBets(r.bets)
      .map(({ bet, stake }) => `${betLabel(bet)} $${stake}`)
      .join(' · ') || 'no stake',
});

export const fishPrawnCrabResultOf = (r: FishPrawnCrabRound): FishPrawnCrabFairResult => ({
  dice: [...r.dice],
  bets: { ...r.bets },
});

export function fishPrawnCrabRoundSnapshot(r: FishPrawnCrabRound): FairRoundSnapshot<FishPrawnCrabFairResult> {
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
    gameId: FISH_PRAWN_CRAB_GAME_ID,
    gameName: FISH_PRAWN_CRAB_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: fishPrawnCrabResultOf(r),
    seeds,
  }));
}
