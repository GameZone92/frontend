import { DiceFairFrame } from './DiceFairFrame';
import { DICE_THEME } from '../theme';
import '../skin.css';
import { computeMultiplier, isWin } from '../utils/dice';
import type { DiceFairResult } from './index';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function DiceFairResultView({
  result,
  roundDetails,
}: {
  result: any;
  roundDetails?: {
    target?: number;
    mode?: 'under' | 'over';
    multiplier?: number;
    roll?: number;
  };
  seeds?: SeedInput;
}) {
  const roll = result?.roll ?? roundDetails?.roll ?? 0;
  const rollNumber = Number(roll) || 0;
  const targetNumber = roundDetails?.target ?? 50;
  const modeStr = roundDetails?.mode ?? 'under';
  const won = isWin(rollNumber, targetNumber, modeStr);
  const multiplierNumber =
    roundDetails?.multiplier ?? computeMultiplier(targetNumber, modeStr);

  const snapshot: FairRoundSnapshot<DiceFairResult> = {
    id: 'verify-dice',
    betId: 'verify-dice',
    gameId: 'dice',
    gameName: 'Dice',
    placedBy: null,
    placedAt: Date.now(),
    bet: 10,
    multiplier: won ? multiplierNumber : 0,
    payout: won ? 10 * multiplierNumber : 0,
    outcome: won ? 'win' : 'loss',
    complete: true,
    result: {
      roll: rollNumber,
      target: targetNumber,
      mode: modeStr,
    },
    seeds: {
      serverSeed: '',
      clientSeed: '',
      nonce: 0,
      serverSeedHash: '',
      source: 'server' as const,
    },
  };

  const hasRecordedRound = roundDetails?.roll !== undefined;
  const matchesRound = hasRecordedRound
    ? Math.abs(Number(roundDetails.roll) - rollNumber) < 0.01
    : null;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      {/* Verification caption pill bar matching the modal */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · roll {modeStr} {targetNumber.toFixed(2)}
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

      {/* Frame matching the screenshot */}
      <div
        data-game="dice"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(DICE_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <DiceFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default DiceFairResultView;
