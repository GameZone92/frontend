import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { COLOR_ORBIT_THEME } from '../theme';
import type { ColorOrbitBets, ColorOrbitColor, ColorOrbitRound } from '../types';
import { COLORS, COLOR_LABEL, EMPTY_BETS, RING, drawBead } from '../utils/colorOrbit';

/** What the color orbit frame needs to redraw a round. */
export interface ColorOrbitFairResult {
  bead: number;
  color: ColorOrbitColor;
  bets: ColorOrbitBets;
}

export const COLOR_ORBIT_GAME_ID = 'color-orbit';
export const COLOR_ORBIT_GAME_NAME = 'Ring of Fortune';

export const colorOrbitFair = registerFairGame<ColorOrbitFairResult>({
  id: COLOR_ORBIT_GAME_ID,
  name: COLOR_ORBIT_GAME_NAME,
  theme: COLOR_ORBIT_THEME,
  Frame: lazy(() => import('./ColorOrbitFairFrame').then((m) => ({ default: m.ColorOrbitFairFrame }))),
  // Draw the bead from the seeds, as the store does.
  verify: (random, base) => {
    const bead = drawBead(random);
    return { bead, color: RING[bead]!, bets: base?.bets ?? EMPTY_BETS };
  },
  fingerprint: (r) => `${r.bead}:${r.color}`,
  describe: (r) =>
    COLORS.filter((c) => (r.bets[c] ?? 0) > 0)
      .map((c) => `${COLOR_LABEL[c]} $${r.bets[c]}`)
      .join(' · ') || 'no stake',
});

export const colorOrbitResultOf = (r: ColorOrbitRound): ColorOrbitFairResult => ({
  bead: r.bead,
  color: r.color,
  bets: { ...r.bets },
});

export function colorOrbitRoundSnapshot(r: ColorOrbitRound): FairRoundSnapshot<ColorOrbitFairResult> {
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
    gameId: COLOR_ORBIT_GAME_ID,
    gameName: COLOR_ORBIT_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.totalStake,
    multiplier: r.totalStake > 0 ? Math.round((r.payout / r.totalStake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
    result: colorOrbitResultOf(r),
    seeds,
  }));
}
