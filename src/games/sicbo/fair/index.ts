import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { SICBO_THEME } from '../theme';
import type { SicBoBets, SicBoDice, SicBoRound } from '../types';
import { betLabel, drawDice, stakedBets } from '../utils/sicbo';

/** What the Sic Bo frame needs to redraw a round. */
export interface SicBoFairResult {
  dice: SicBoDice;
  bets: SicBoBets;
}

export const SICBO_GAME_ID = 'sicbo';
export const SICBO_GAME_NAME = 'Sic Bo';

export const sicBoFair = registerFairGame<SicBoFairResult>({
  id: SICBO_GAME_ID,
  name: SICBO_GAME_NAME,
  theme: SICBO_THEME,
  Frame: lazy(() => import('./SicBoFairFrame').then((m) => ({ default: m.SicBoFairFrame }))),
  // Draw the three dice from the seeds, as the store does.
  verify: (random, base) => ({ dice: drawDice(random), bets: base?.bets ?? {} }),
  fingerprint: (r) => r.dice.join(','),
  describe: (r) =>
    stakedBets(r.bets)
      .map(({ bet, stake }) => `${betLabel(bet)} $${stake}`)
      .join(' · ') || 'no stake',
});

export const sicBoResultOf = (r: SicBoRound): SicBoFairResult => ({
  dice: [...r.dice],
  bets: { ...r.bets },
});

export function sicBoRoundSnapshot(r: SicBoRound): FairRoundSnapshot<SicBoFairResult> {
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
    gameId: SICBO_GAME_ID,
    gameName: SICBO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: sicBoResultOf(r),
    seeds,
  }));
}
