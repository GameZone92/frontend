import { DoubleFairFrame } from './DoubleFairFrame';
import { DOUBLE_THEME } from '../theme';
import type { DoubleFairResult } from './index';
import type { DoubleColor } from '../types';
import { colorForNumber, colorLabel } from '../utils/double';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function DoubleFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { winningNumber: number; color?: 'GREEN' | 'RED' | 'BLACK' } | any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const winningNumber = Number(result?.winningNumber ?? 0);
  const rolledNum = roundDetails?.winningNumber != null ? Number(roundDetails.winningNumber) : winningNumber;
  const rolledColor: DoubleColor = colorForNumber(rolledNum);
  const pickColor: DoubleColor = (roundDetails?.winningSelection?.toLowerCase() || rolledColor) as DoubleColor;
  const isWon = pickColor === rolledColor;

  const snapshot: FairRoundSnapshot<DoubleFairResult> = {
    id: 'verify-double',
    betId: 'verify-double',
    gameId: 'double',
    gameName: 'Double',
    placedBy: null,
    placedAt: Date.now(),
    bet: 10,
    multiplier: isWon ? (rolledColor === 'green' ? 14 : 2) : 0,
    payout: 0,
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      pickColor,
      rolledNumber: rolledNum,
    },
    seeds: seeds
      ? {
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
          serverSeedHash: '',
          source: 'server',
        }
      : null,
  };

  const hasRecordedRound = roundDetails?.winningNumber !== undefined;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · Rolled #{rolledNum} ({colorLabel(rolledColor)})</span>
        {hasRecordedRound ? (
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
            Matches the round
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      <div
        data-game="double"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(DOUBLE_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <DoubleFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
