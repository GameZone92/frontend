import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { MOLES_THEME } from '../theme';
import type { MolesRound, MolesStep } from '../types';

export const MOLES_GAME_ID = 'moles';
export const MOLES_GAME_NAME = 'Moles';

export interface MolesFairResult {
  moleCount: number;
  streak: number;
  pickedHole: number;
  moleHoles: number[];
  steps: MolesStep[];
  waves?: number[][];
}

export const molesFair = registerFairGame<MolesFairResult>({
  id: MOLES_GAME_ID,
  name: MOLES_GAME_NAME,
  theme: MOLES_THEME,
  Frame: lazy(() => import('./MolesFairFrame').then((m) => ({ default: m.MolesFairFrame }))),
  verify: (random, base) => {
    const moleCount = base?.moleCount ?? 4;
    const waves: number[][] = [];
    for (let step = 1; step <= 9; step++) {
      const holes = Array.from({ length: 7 }, (_, i) => i);
      for (let i = holes.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        const temp = holes[i];
        holes[i] = holes[j]!;
        holes[j] = temp!;
      }
      waves.push(holes.slice(0, moleCount).sort((a, b) => a - b));
    }
    return {
      moleCount,
      streak: base?.streak ?? 0,
      pickedHole: base?.pickedHole ?? 0,
      moleHoles: waves[0] || [],
      steps: base?.steps || [],
      waves,
    };
  },
  fingerprint: (r) => (r.moleHoles || []).join(','),
  describe: (r) => `${r.moleCount} moles · ${r.streak} hit${r.streak === 1 ? '' : 's'}`,
});

export function molesRoundSnapshot(r: MolesRound): FairRoundSnapshot<MolesFairResult> {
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
    gameId: MOLES_GAME_ID,
    gameName: MOLES_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: {
      moleCount: r.moleCount,
      streak: r.streak ?? (r.outcome === 'win' ? 1 : 0),
      pickedHole: r.pickedHole,
      moleHoles: r.moleHoles || [],
      steps: r.steps || [],
    },
    seeds,
    complete: true,
  }));
}
