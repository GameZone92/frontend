import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { SLIDE_THEME } from '../theme';
import type { SlideRound } from '../types';
import { generateMultiplier } from '../utils/slide';

export interface SlideFairResult {
  rolled: number;
  target: number;
}

export const SLIDE_GAME_ID = 'slide';
export const SLIDE_GAME_NAME = 'Slide';

export const slideFair = registerFairGame<SlideFairResult>({
  id: SLIDE_GAME_ID,
  name: SLIDE_GAME_NAME,
  theme: SLIDE_THEME,
  Frame: lazy(() => import('./SlideFairFrame').then((m) => ({ default: m.SlideFairFrame }))),
  verify: (random, base) => ({ rolled: generateMultiplier(random), target: base?.target ?? 2 }),
  fingerprint: (r) => r.rolled.toFixed(2),
  describe: (r) => `target ${r.target.toFixed(2)}x`,
});

export const slideResultOf = (r: Pick<SlideRound, 'rolled' | 'target'>): SlideFairResult => ({
  rolled: r.rolled,
  target: r.target,
});

export function slideRoundSnapshot(r: SlideRound): FairRoundSnapshot<SlideFairResult> {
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
    gameId: SLIDE_GAME_ID,
    gameName: SLIDE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.target : 0,
    payout: r.payout,
    outcome: r.outcome,
    complete: true,
    result: { rolled: r.rolled, target: r.target },
    seeds,
  }));
}
