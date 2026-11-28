import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { KENO_THEME } from '../theme';
import type { KenoRisk, KenoRound } from '../types';
import { generateDraw } from '../utils/keno';

/** What the keno frame needs to redraw a round. */
export interface KenoFairResult {
  risk: KenoRisk;
  picks: number[];
  drawn: number[];
}

export const KENO_GAME_ID = 'keno';
export const KENO_GAME_NAME = 'Keno';

export const kenoFair = registerFairGame<KenoFairResult>({
  id: KENO_GAME_ID,
  name: KENO_GAME_NAME,
  theme: KENO_THEME,
  Frame: lazy(() => import('./KenoFairFrame').then((m) => ({ default: m.KenoFairFrame }))),
  verify: (random, base) => ({
    risk: base?.risk ?? 'medium',
    picks: base?.picks ?? [],
    drawn: generateDraw(random),
  }),
  fingerprint: (r) => r.drawn.join(','),
  describe: (r) => `${r.picks.length} pick${r.picks.length === 1 ? '' : 's'} · ${r.risk} risk`,
});

export const kenoResultOf = (r: Pick<KenoRound, 'risk' | 'picks' | 'drawn'>): KenoFairResult => ({
  risk: r.risk,
  picks: [...r.picks],
  drawn: [...r.drawn],
});

export function kenoRoundSnapshot(r: KenoRound): FairRoundSnapshot<KenoFairResult> {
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
    gameId: KENO_GAME_ID,
    gameName: KENO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: kenoResultOf(r),
    seeds,
  }));
}
