import { WheelFairFrame } from './WheelFairFrame';
import { WHEEL_THEME } from '../theme';
import type { WheelFairResult } from './index';
import { generateSegment, getMultipliers } from '../utils/wheel';
import type { WheelRisk, WheelSegments } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { createFairRandom } from '../../core/fair/engine';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function WheelFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: {
    segments?: number;
    risk?: 'low' | 'medium' | 'high';
    segment?: number;
    multiplier?: number;
    isWon?: boolean;
  };
  seeds?: SeedInput;
}) {
  const segment = result?.segment ?? roundDetails?.segment ?? 0;
  const initialSegments = result?.segments ?? roundDetails?.segments ?? 10;
  const safeSegments = (roundDetails?.segments ?? initialSegments ?? 10) as WheelSegments;
  const risk = (roundDetails?.risk ?? 'medium') as WheelRisk;
  const landedSegment = seeds
    ? generateSegment(safeSegments, createFairRandom(seeds))
    : Math.min(safeSegments - 1, segment);
  const multipliers = getMultipliers(risk, safeSegments);
  const landedMult = multipliers[landedSegment] ?? 0;
  const won = landedMult >= 1;
  const hasRecordedRound = roundDetails?.segment !== undefined;
  const matchesRound = hasRecordedRound ? roundDetails.segment === landedSegment : null;

  const snapshot: FairRoundSnapshot<WheelFairResult> = {
    id: 'verify-wheel',
    betId: 'verify-wheel',
    gameId: 'wheel',
    gameName: 'Wheel',
    placedBy: null,
    placedAt: Date.now(),
    bet: 10,
    multiplier: landedMult,
    payout: won ? 10 * landedMult : 0,
    outcome: won ? 'win' : 'loss',
    complete: true,
    result: {
      segments: safeSegments,
      risk,
      segment: landedSegment,
      multipliers,
    },
    seeds: {
      serverSeed: seeds?.serverSeed ?? '',
      clientSeed: seeds?.clientSeed ?? '',
      nonce: seeds?.nonce ?? 0,
      serverSeedHash: '',
      source: 'server' as const,
    },
  };

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      {/* Verification caption pill bar matching the modal */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · {safeSegments} segments · {risk} risk
        </span>
        {hasRecordedRound ? (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold shadow-sm',
              matchesRound
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
            )}
          >
            {matchesRound ? 'Matches the round' : 'Does not match the round'}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      {/* Frame matching the screenshot & modal */}
      <div
        data-game="wheel"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(WHEEL_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <WheelFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default WheelFairResultView;
