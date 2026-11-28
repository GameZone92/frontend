import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { HILO_THEME } from '../theme';
import type { HiloFairDraw, HiloRound } from '../types';
import { drawCard, isWinningPick } from '../utils/hilo';

/** What the hi-lo frame needs to redraw a round. */
export interface HiloFairResult {
  /** The starting card, then every card drawn, with the side called on it. */
  draws: HiloFairDraw[];
}

export const HILO_GAME_ID = 'hilo';
export const HILO_GAME_NAME = 'Hi-Lo';

export const hiloFair = registerFairGame<HiloFairResult>({
  id: HILO_GAME_ID,
  name: HILO_GAME_NAME,
  theme: HILO_THEME,
  Frame: lazy(() => import('./HiloFairFrame').then((m) => ({ default: m.HiloFairFrame }))),
  verify: (random, base) => {
    const start = drawCard(random);
    const draws: HiloFairDraw[] = [{ rank: start.rank, suit: start.suit, kind: 'start' }];
    let current = start.rank;
    const steps = base?.draws.slice(1) ?? [{ kind: 'win', pick: 'higher' } as Partial<HiloFairDraw>];
    for (const step of steps) {
      const next = drawCard(random);
      if (step.kind === 'skip') {
        draws.push({ rank: next.rank, suit: next.suit, kind: 'skip' });
      } else {
        const pick = step.pick ?? 'higher';
        const won = isWinningPick(current, next.rank, pick);
        draws.push({ rank: next.rank, suit: next.suit, kind: won ? 'win' : 'loss', pick });
        if (!won) break;
      }
      current = next.rank;
    }
    return { draws };
  },
  fingerprint: (r) => r.draws.map((d) => `${d.rank}${d.suit[0]}`).join(','),
  describe: (r) => `${r.draws.length - 1} card${r.draws.length === 2 ? '' : 's'} drawn`,
});

export function hiloRoundSnapshot(r: HiloRound): FairRoundSnapshot<HiloFairResult> {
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
    gameId: HILO_GAME_ID,
    gameName: HILO_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: { draws: r.draws ?? [] },
    seeds,
    complete: r.draws != null,
  }));
}
