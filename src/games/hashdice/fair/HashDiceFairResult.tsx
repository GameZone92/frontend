import { HashDiceFairFrame } from './HashDiceFairFrame';
import { HASH_DICE_THEME } from '../theme';
import type { HashDiceFairResult } from './index';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';
import type { HashDiceMode } from '../types';
import { clampTarget, computeMultiplier, formatRoll5, isWin } from '../utils/hashdice';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function HashDiceFairResultView({
  result,
  roundDetails,
}: {
  result: any;
  roundDetails?: {
    target?: number;
    mode?: HashDiceMode;
    multiplier?: number;
    roll?: number;
    rollFormatted?: string;
    hash?: string;
    payout?: number;
    bet?: number;
  };
  seeds?: SeedInput;
}) {
  const rollNumber = Number(result?.roll ?? roundDetails?.roll ?? 0);
  const rollFormattedStr = result?.rollFormatted ?? roundDetails?.rollFormatted ?? formatRoll5(rollNumber);
  const targetNumber = clampTarget(Number(roundDetails?.target ?? result?.target ?? 50000));
  const modeStr: HashDiceMode = (roundDetails?.mode ?? result?.mode ?? 'under') === 'over' ? 'over' : 'under';
  const won = isWin(rollNumber, targetNumber, modeStr);
  const multiplierNumber =
    roundDetails?.multiplier ?? computeMultiplier(targetNumber, modeStr);
  const hashStr = roundDetails?.hash ?? result?.hash ?? '';

  const snapshot: FairRoundSnapshot<HashDiceFairResult> = {
    id: 'verify-hashdice',
    betId: 'verify-hashdice',
    gameId: 'hashdice',
    gameName: 'Hash Dice',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.bet ?? 10),
    multiplier: won ? multiplierNumber : 0,
    payout: won ? Number(roundDetails?.payout ?? 10 * multiplierNumber) : 0,
    outcome: won ? 'win' : 'loss',
    complete: true,
    result: {
      roll: rollNumber,
      rollFormatted: rollFormattedStr,
      target: targetNumber,
      mode: modeStr,
      hash: hashStr,
    },
    seeds: {
      serverSeed: '',
      clientSeed: '',
      nonce: 0,
      serverSeedHash: '',
      source: 'server' as const,
    },
  };

  const hasRecordedRound = roundDetails?.roll !== undefined || roundDetails?.rollFormatted !== undefined;
  const matchesRound = hasRecordedRound
    ? roundDetails?.rollFormatted
      ? roundDetails.rollFormatted === rollFormattedStr
      : Math.abs(Number(roundDetails?.roll) - rollNumber) === 0
    : null;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      {/* Verification caption pill bar matching standard fair result views */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · roll {modeStr} {targetNumber.toLocaleString()}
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

      {/* Frame with Hash Dice theme and interactive outcome display */}
      <div
        data-game="hashdice"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(HASH_DICE_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <HashDiceFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default HashDiceFairResultView;
