import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { DARTS_THEME } from '../theme';
import type { DartsRisk, DartsRound } from '../types';
import { throwDart } from '../utils/darts';

/** What the darts frame needs to redraw a round. */
export interface DartsFairResult {
  risk: DartsRisk;
  /** Landing point on the unit board. */
  x: number;
  y: number;
  ring: number;
  multiplier: number;
}

export const DARTS_GAME_ID = 'darts';
export const DARTS_GAME_NAME = 'Darts';

export const dartsFair = registerFairGame<DartsFairResult>({
  id: DARTS_GAME_ID,
  name: DARTS_GAME_NAME,
  theme: DARTS_THEME,
  Frame: lazy(() => import('./DartsFairFrame').then((m) => ({ default: m.DartsFairFrame }))),
  verify: (random, base) => {
    const risk = base?.risk ?? 'medium';
    return { risk, ...throwDart(risk, random) };
  },
  fingerprint: (r) => `${r.ring}:${r.x.toFixed(6)}:${r.y.toFixed(6)}`,
  describe: (r) => `${r.risk} difficulty`,
});

export function dartsResultOf(r: Pick<DartsRound, 'risk' | 'x' | 'y' | 'ring' | 'multiplier'>): DartsFairResult {
  return { risk: r.risk, x: r.x, y: r.y, ring: r.ring, multiplier: r.multiplier };
}

export function dartsRoundSnapshot(r: DartsRound): FairRoundSnapshot<DartsFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: DARTS_GAME_ID,
    gameName: DARTS_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: dartsResultOf(r),
    seeds,
  }));
}
