import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { WHEEL_THEME } from '../theme';
import type { WheelRisk, WheelRound, WheelSegments } from '../types';
import { generateSegment, getMultipliers } from '../utils/wheel';

/** What the wheel frame needs to redraw a round. */
export interface WheelFairResult {
  segments: WheelSegments;
  risk: WheelRisk;
  /** Slice the wheel stopped on (0-based). */
  segment: number;
  /** Multiplier of every slice; the local table when the server sent none. */
  multipliers: number[];
}

export const WHEEL_GAME_ID = 'wheel';
export const WHEEL_GAME_NAME = 'Wheel';

export const wheelFair = registerFairGame<WheelFairResult>({
  id: WHEEL_GAME_ID,
  name: WHEEL_GAME_NAME,
  theme: WHEEL_THEME,
  Frame: lazy(() => import('./WheelFairFrame').then((m) => ({ default: m.WheelFairFrame }))),
  verify: (random, base) => {
    const segments = base?.segments ?? 10;
    const risk = base?.risk ?? 'medium';
    return {
      segments,
      risk,
      segment: generateSegment(segments, random),
      multipliers: base?.multipliers ?? getMultipliers(risk, segments),
    };
  },
  fingerprint: (r) => String(r.segment),
  describe: (r) => `${r.segments} segments · ${r.risk} risk`,
});

export function wheelResultOf(
  r: Pick<WheelRound, 'segments' | 'risk' | 'segment'>,
  multipliers?: number[] | null,
): WheelFairResult {
  const table =
    multipliers && multipliers.length === r.segments ? multipliers : getMultipliers(r.risk, r.segments);
  return { segments: r.segments, risk: r.risk, segment: r.segment, multipliers: [...table] };
}

export function wheelRoundSnapshot(r: WheelRound): FairRoundSnapshot<WheelFairResult> {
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
    gameId: WHEEL_GAME_ID,
    gameName: WHEEL_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: wheelResultOf(r),
    seeds,
  }));
}
