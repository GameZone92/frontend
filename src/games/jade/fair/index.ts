import { lazy } from 'react';

import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { JADE_THEME } from '../theme';
import type { JadeGrade, JadeRound } from '../types';
import { drawGem } from '../utils/jade';

/** What the jade frame needs to redraw a round. */
export interface JadeFairResult {
  /** The gem revealed by the last stone of the batch. */
  gem: JadeGrade;
  /** Stones cut in the round (one float each). */
  batchCount: number;
  multiplier: number;
}

export const JADE_GAME_ID = 'jade';
export const JADE_GAME_NAME = 'Jade';

export const jadeFair = registerFairGame<JadeFairResult>({
  id: JADE_GAME_ID,
  name: JADE_GAME_NAME,
  theme: JADE_THEME,
  Frame: lazy(() =>
    import('./JadeFairFrame').then((m) => ({ default: m.JadeFairFrame })),
  ),
  // One float per stone in the batch; the round shows the last stone's gem.
  verify: (random, base) => {
    const batchCount = base?.batchCount ?? 1;
    let gem = drawGem(random);
    for (let i = 1; i < batchCount; i++) gem = drawGem(random);
    return { gem: gem.id, batchCount, multiplier: gem.multiplier };
  },
  fingerprint: (r) => `${r.gem}:${r.batchCount}`,
  describe: (r) => `${r.batchCount} stone${r.batchCount === 1 ? '' : 's'}`,
});

export function jadeResultOf(
  r: Pick<JadeRound, 'gem' | 'batchCount' | 'multiplier'>,
): JadeFairResult {
  return { gem: r.gem, batchCount: r.batchCount, multiplier: r.multiplier };
}

export function jadeRoundSnapshot(
  r: JadeRound,
): FairRoundSnapshot<JadeFairResult> {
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
    gameId: JADE_GAME_ID,
    gameName: JADE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: jadeResultOf(r),
    seeds,
  }));
}
