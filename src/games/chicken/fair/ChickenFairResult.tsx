import { ChickenFairFrame } from './ChickenFairFrame';
import { CHICKEN_THEME } from '../theme';
import type { ChickenFairResult } from './index';
import type { ChickenDifficulty } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle } from '../../core';
import { generateRoadLanes, getPreset } from '../utils/chicken';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  options?: any;
}

export function ChickenFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const difficulty: ChickenDifficulty = (
    roundDetails?.difficulty ||
    result?.difficulty ||
    seeds?.options?.difficulty ||
    'easy'
  ).toLowerCase() as ChickenDifficulty;

  const preset = getPreset(difficulty);
  const isRecorded = !!roundDetails?.id || !!roundDetails?.status;
  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'CASHED_OUT');

  // In recorded round: use stored outcome. In seed simulation: use first hazard index.
  const firstHazard = result?.firstHazardIndex != null ? Number(result.firstHazardIndex) : null;
  const detonatedAt = isRecorded
    ? (roundDetails?.detonatedAt != null ? Number(roundDetails.detonatedAt) : (isWon ? null : Number(roundDetails?.lanesCleared ?? 0)))
    : firstHazard;

  const lanesCleared = isRecorded
    ? Math.max(0, Number(roundDetails?.lanesCleared ?? (detonatedAt != null ? detonatedAt : preset.lanes)))
    : (firstHazard != null ? firstHazard : preset.lanes);

  const multiplierNumber = isRecorded
    ? (isWon ? Number(roundDetails?.multiplier ?? 1.0) : 0)
    : (detonatedAt != null ? 0 : (preset.multipliers[preset.multipliers.length - 1] ?? 1.0));

  const rawLanes = roundDetails?.lanes ?? roundDetails?.laneResults ?? result?.lanes;
  const lanes =
    Array.isArray(rawLanes) && rawLanes.length > 0
      ? rawLanes
      : generateRoadLanes(difficulty);

  const snapshot: FairRoundSnapshot<ChickenFairResult> = {
    id: String(roundDetails?.id || 'verify-chicken'),
    betId: String(roundDetails?.id || 'verify-chicken'),
    gameId: 'chicken',
    gameName: 'Chicken',
    placedBy: roundDetails?.placedBy ?? null,
    placedAt: roundDetails?.timestamp ?? Date.now(),
    bet: Number(roundDetails?.betAmount ?? roundDetails?.bet ?? 10),
    multiplier: multiplierNumber,
    payout: isWon ? Number(roundDetails?.payout ?? 0) : 0,
    outcome: detonatedAt != null ? 'loss' : 'win',
    complete: true,
    result: {
      difficulty,
      lanes,
      lanesCleared,
      detonatedAt,
    },
    seeds: seeds
      ? {
          serverSeedHash: '',
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
          source: 'server',
        }
      : null,
  };

  return (
    <div
      className={cn('flex w-full flex-col items-center justify-center py-2')}
      style={themeStyle(CHICKEN_THEME)}
    >
      <ChickenFairFrame snapshot={snapshot} />
    </div>
  );
}
