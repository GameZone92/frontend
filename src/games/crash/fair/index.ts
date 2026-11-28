import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { CRASH_THEME } from '../theme';
import type { Round } from '../types';
import { generateCrashPoint } from '../utils/crash';

/** What the crash frame needs to redraw a round. */
export interface CrashFairResult {
  crashPoint: number;
  /** Multiplier the player cashed out at, or null (busted / no bet). */
  cashedOutAt: number | null;
}

export const CRASH_GAME_ID = 'crash';
export const CRASH_GAME_NAME = 'Crash';

export const crashFair = registerFairGame<CrashFairResult>({
  id: CRASH_GAME_ID,
  name: CRASH_GAME_NAME,
  theme: CRASH_THEME,
  Frame: lazy(() => import('./CrashFairFrame').then((m) => ({ default: m.CrashFairFrame }))),
  verify: (random, base) => {
    const crashPoint = generateCrashPoint(random);
    const cashedOutAt = base?.cashedOutAt ?? null;
    return { crashPoint, cashedOutAt: cashedOutAt != null && cashedOutAt <= crashPoint ? cashedOutAt : null };
  },
  fingerprint: (r) => r.crashPoint.toFixed(2),
  describe: (r) => (r.cashedOutAt != null ? `cashed out at ${r.cashedOutAt.toFixed(2)}x` : 'no cash-out'),
});

export function crashRoundSnapshot(r: Round): FairRoundSnapshot<CrashFairResult> {
  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: CRASH_GAME_ID,
    gameName: CRASH_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.cashedOutAt ?? 0,
    payout: r.payout,
    outcome: r.cashedOutAt != null ? 'win' : 'loss',
    result: { crashPoint: r.crashPoint, cashedOutAt: r.cashedOutAt },
  }));
}
