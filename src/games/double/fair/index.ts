import { lazy } from 'react';

import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
  type FairSeedInfo,
} from '../../core/fair';
import { isDemoSession } from '../../core/platform';
import { DOUBLE_THEME } from '../theme';
import type { DoubleColor, DoubleRound } from '../types';
import { rollNumber } from '../utils/double';

/** What the double frame needs to redraw a round. */
export interface DoubleFairResult {
  pickColor: DoubleColor;
  rolledNumber: number;
}

export const DOUBLE_GAME_ID = 'double';
export const DOUBLE_GAME_NAME = 'Double';

export const doubleFair = registerFairGame<DoubleFairResult>({
  id: DOUBLE_GAME_ID,
  name: DOUBLE_GAME_NAME,
  theme: DOUBLE_THEME,
  Frame: lazy(() => import('./DoubleFairFrame').then((m) => ({ default: m.DoubleFairFrame }))),
  verify: (random, base) => ({ pickColor: base?.pickColor ?? 'red', rolledNumber: rollNumber(random) }),
  fingerprint: (r) => String(r.rolledNumber),
  describe: (r) => `picked ${r.pickColor}`,
});

export const doubleResultOf = (r: Pick<DoubleRound, 'pickColor' | 'rolledNumber'>): DoubleFairResult => ({
  pickColor: r.pickColor,
  rolledNumber: r.rolledNumber,
});

/** Snapshot of a history row; server rows carry the round's seeds (server seed revealed once rotated). */
export function doubleRoundSnapshot(r: DoubleRound): FairRoundSnapshot<DoubleFairResult> {
  const fairSeeds = r.fairSeeds;
  const isDemo = isDemoSession();
  const seeds: FairSeedInfo | null =
    fairSeeds?.serverSeedHash && fairSeeds?.clientSeed
      ? {
          clientSeed: fairSeeds.clientSeed,
          serverSeedHash: fairSeeds.serverSeedHash,
          serverSeed: fairSeeds.serverSeed ?? null,
          nonce: fairSeeds.nonce ?? 0,
          source: (isDemo ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: DOUBLE_GAME_ID,
    gameName: DOUBLE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    seeds,
    result: doubleResultOf(r),
  }));
}
