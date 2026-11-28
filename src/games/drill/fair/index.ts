import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { DRILL_THEME } from '../theme';
import type { DrillId, DrillRound } from '../types';
import { generateDrillMultiplier } from '../utils/drill';

export interface DrillFairResult {
  target: number;
  chosenDrill: DrillId;
  outcomes: Record<DrillId, number>;
  chosenMultiplier: number;
}

export const DRILL_GAME_ID = 'drill';
export const DRILL_GAME_NAME = 'Drill';

export const drillFair = registerFairGame<DrillFairResult>({
  id: DRILL_GAME_ID,
  name: DRILL_GAME_NAME,
  theme: DRILL_THEME,
  Frame: lazy(() => import('./DrillFairFrame').then((m) => ({ default: m.DrillFairFrame }))),
  verify: (random, base) => {
    // Generate multipliers for the 3 drills in order using the random seed
    const cyan = generateDrillMultiplier(random);
    const yellow = generateDrillMultiplier(random);
    const green = generateDrillMultiplier(random);

    const chosenDrill: DrillId = base?.chosenDrill ?? 'cyan_diamond';
    const outcomes: Record<DrillId, number> = {
      cyan_diamond: cyan,
      yellow_circle: yellow,
      green_triangle: green,
    };

    return {
      target: base?.target ?? 2.0,
      chosenDrill,
      outcomes,
      chosenMultiplier: outcomes[chosenDrill] ?? cyan,
    };
  },
  fingerprint: (r) => `${r.chosenDrill}:${r.chosenMultiplier.toFixed(2)}x`,
  describe: (r) => `Drill ${r.chosenDrill} · Target ${r.target.toFixed(2)}x · Result ${r.chosenMultiplier.toFixed(2)}x`,
});

export const drillResultOf = (r: DrillRound): DrillFairResult => ({
  target: r.target,
  chosenDrill: r.chosenDrill,
  outcomes: r.outcomes,
  chosenMultiplier: r.chosenMultiplier,
});

export function drillRoundSnapshot(r: DrillRound): FairRoundSnapshot<DrillFairResult> {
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
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.target : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: drillResultOf(r),
    seeds,
  }));
}
