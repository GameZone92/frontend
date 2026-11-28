import { lazy } from 'react';

import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { RUSSIAN_ROULETTE_THEME } from '../theme';
import type { RouletteRound, Shooter } from '../types';
import {
  DEFAULT_BULLETS,
  bulletsLabel,
  clampBullets,
  drawLayout,
  shotsLabel,
} from '../utils/russianRoulette';

/** What the frame needs to redraw a round. */
export interface RouletteFairResult {
  bullets: number;
  /** The six chambers in firing order, `true` = loaded. */
  layout: boolean[];
  /** Who pulled the trigger, shot by shot; the last shot is the one that fired. */
  shooters: Shooter[];
}

export const RUSSIAN_ROULETTE_GAME_ID = 'bullet';
export const RUSSIAN_ROULETTE_GAME_NAME = 'Bullet';

export const russianRouletteFair = registerFairGame<RouletteFairResult>({
  id: RUSSIAN_ROULETTE_GAME_ID,
  name: RUSSIAN_ROULETTE_GAME_NAME,
  theme: RUSSIAN_ROULETTE_THEME,
  Frame: lazy(() =>
    import('./RussianRouletteFairFrame').then((m) => ({ default: m.RussianRouletteFairFrame })),
  ),
  // The seeds fix the whole cylinder; the bullet count and who pulled the trigger
  // (the player's choices) are replayed from `base`, up to the shot that fired.
  verify: (random, base) => {
    const bullets = clampBullets(base?.bullets ?? DEFAULT_BULLETS);
    const layout = drawLayout(random, bullets);
    const shooters: Shooter[] = [];
    for (const shooter of base?.shooters ?? ['player' as const]) {
      shooters.push(shooter);
      if (layout[shooters.length - 1]) break;
    }
    return { bullets, layout, shooters };
  },
  fingerprint: (r) => r.layout.map((loaded) => (loaded ? '1' : '0')).join(''),
  describe: (r) => `${bulletsLabel(r.bullets)} · ${shotsLabel(r.shooters.length)}`,
});

export const rouletteResultOf = (
  r: Pick<RouletteRound, 'bullets' | 'layout' | 'shooters'>,
): RouletteFairResult => ({
  bullets: r.bullets,
  layout: r.layout,
  shooters: r.shooters,
});

export function rouletteRoundSnapshot(r: RouletteRound): FairRoundSnapshot<RouletteFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: r.source ?? 'local',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: RUSSIAN_ROULETTE_GAME_ID,
    gameName: RUSSIAN_ROULETTE_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: rouletteResultOf(r),
    seeds,
  }));
}
