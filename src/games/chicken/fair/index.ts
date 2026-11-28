import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { CHICKEN_THEME } from '../theme';
import type { ChickenDifficulty, ChickenLane, ChickenRound } from '../types';
import { generateRoadLanes, getPreset } from '../utils/chicken';

export interface ChickenFairResult {
  difficulty: ChickenDifficulty;
  lanes: ChickenLane[];
  lanesCleared: number;
  detonatedAt: number | null;
}

export const CHICKEN_GAME_ID = 'chicken';
export const CHICKEN_GAME_NAME = 'Chicken';

export const chickenFair = registerFairGame<ChickenFairResult>({
  id: CHICKEN_GAME_ID,
  name: CHICKEN_GAME_NAME,
  theme: CHICKEN_THEME,
  Frame: lazy(() => import('./ChickenFairFrame').then((m) => ({ default: m.ChickenFairFrame }))),
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'easy';
    const lanes = generateRoadLanes(difficulty, random);
    const lanesCleared = base?.lanesCleared ?? 0;
    const detonatedAt = base?.detonatedAt ?? null;
    return {
      difficulty,
      lanes,
      lanesCleared,
      detonatedAt,
    };
  },
  fingerprint: (r) => r.lanes.map((l) => (l.isHazard ? 'X' : 'O')).join(''),
  describe: (r) => {
    const preset = getPreset(r.difficulty);
    return `${preset.label} · ${r.lanesCleared} / ${preset.lanes} lanes cleared`;
  },
});

export function chickenRoundSnapshot(r: ChickenRound): FairRoundSnapshot<ChickenFairResult> {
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

  const preset = getPreset(r.difficulty);
  const rawLanes = (r as any).laneResults ?? (r as any).lanes;
  const lanes =
    Array.isArray(rawLanes) && rawLanes.length === preset.lanes
      ? rawLanes
      : generateRoadLanes(r.difficulty);

  const detonatedAt =
    (r as any).detonatedAt != null
      ? (r as any).detonatedAt
      : r.outcome === 'loss'
      ? r.lanesCleared
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: CHICKEN_GAME_ID,
    gameName: CHICKEN_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'loss' ? 0 : r.multiplier,
    payout: r.outcome === 'loss' ? 0 : r.payout,
    outcome: r.outcome,
    result: {
      difficulty: r.difficulty,
      lanes,
      lanesCleared: r.lanesCleared,
      detonatedAt,
    },
    seeds,
    complete: true,
  }));
}
