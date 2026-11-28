import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { LIMBO_THEME } from '../theme';
import type { LimboRound } from '../types';
import { generateMultiplier } from '../utils/limbo';

/** What the limbo frame needs to redraw a round. */
export interface LimboFairResult {
  rolled: number;
  target: number;
}

export const LIMBO_GAME_ID = 'limbo';
export const LIMBO_GAME_NAME = 'Limbo';

export const limboFair = registerFairGame<LimboFairResult>({
  id: LIMBO_GAME_ID,
  name: LIMBO_GAME_NAME,
  theme: LIMBO_THEME,
  Frame: lazy(() => import('./LimboFairFrame').then((m) => ({ default: m.LimboFairFrame }))),
  verify: (random, base) => ({ rolled: generateMultiplier(random), target: base?.target ?? 2 }),
  fingerprint: (r) => r.rolled.toFixed(2),
  describe: (r) => `target ${r.target.toFixed(2)}x`,
});

export const limboResultOf = (r: Pick<LimboRound, 'rolled' | 'target'>): LimboFairResult => ({
  rolled: r.rolled,
  target: r.target,
});

export function limboRoundSnapshot(r: LimboRound): FairRoundSnapshot<LimboFairResult> {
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
    gameId: LIMBO_GAME_ID,
    gameName: LIMBO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.target : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: limboResultOf(r),
    seeds,
  }));
}
