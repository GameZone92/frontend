import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { PLINKO_THEME } from '../theme';
import type { PlinkoRisk, PlinkoRound } from '../types';
import { DEFAULT_RISK, DEFAULT_ROWS } from '../utils/plinko';

/** What the plinko frame needs to redraw a round. */
export interface PlinkoFairResult {
  rows: number;
  risk: PlinkoRisk;
  /** Bucket the ball landed in (0 = leftmost). */
  slotIndex: number;
}

export const PLINKO_GAME_ID = 'plinko';
export const PLINKO_GAME_NAME = 'Plinko';

export const plinkoFair = registerFairGame<PlinkoFairResult>({
  id: PLINKO_GAME_ID,
  name: PLINKO_GAME_NAME,
  theme: PLINKO_THEME,
  Frame: lazy(() => import('./PlinkoFairFrame').then((m) => ({ default: m.PlinkoFairFrame }))),
  verify: (random, base) => {
    const rows = base?.rows ?? DEFAULT_ROWS;
    let slotIndex = 0;
    for (let i = 0; i < rows; i++) {
      if (random() >= 0.5) slotIndex++;
    }
    return { rows, risk: base?.risk ?? DEFAULT_RISK, slotIndex };
  },
  fingerprint: (r) => String(r.slotIndex),
  describe: (r) => `${r.rows} rows · ${r.risk} risk`,
});

export function plinkoRoundSnapshot(r: PlinkoRound): FairRoundSnapshot<PlinkoFairResult> {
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
    gameId: PLINKO_GAME_ID,
    gameName: PLINKO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: { rows: r.rows, risk: r.risk, slotIndex: r.slotIndex },
    seeds,
  }));
}
