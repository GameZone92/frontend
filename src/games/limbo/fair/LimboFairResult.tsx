import { LimboFairFrame } from './LimboFairFrame';
import { LIMBO_THEME } from '../theme';
import '../skin.css';
import type { LimboFairResult } from './index';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function LimboFairResultView({
  result,
  roundDetails,
}: {
  result: any;
  roundDetails?: {
    target?: number;
    multiplier?: number;
    isWon?: boolean;
    rolled?: number;
  };
  seeds?: SeedInput;
}) {
  const multiplier = result?.multiplier ?? roundDetails?.multiplier ?? 1.0;
  const rolled = Number(multiplier) || 1.0;
  const target = roundDetails?.target ?? 2.0;
  const won = rolled >= target;
  const payoutMultiplier = won ? target : 0;
  const hasRecordedRound = roundDetails?.rolled !== undefined;
  const matchesRound = hasRecordedRound
    ? Math.abs(Number(roundDetails.rolled) - rolled) < 0.01
    : null;

  const snapshot: FairRoundSnapshot<LimboFairResult> = {
    id: 'verify-limbo',
    betId: 'verify-limbo',
    gameId: 'limbo',
    gameName: 'Limbo',
    placedBy: null,
    placedAt: Date.now(),
    bet: 10,
    multiplier: payoutMultiplier,
    payout: won ? 10 * target : 0,
    outcome: won ? 'win' : 'loss',
    complete: true,
    result: {
      rolled,
      target,
    },
    seeds: {
      serverSeed: '',
      clientSeed: '',
      nonce: 0,
      serverSeedHash: '',
      source: 'server' as const,
    },
  };

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      {/* Verification caption pill bar matching the modal */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · target {target.toFixed(2)}x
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
        data-game="limbo"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(LIMBO_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <LimboFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default LimboFairResultView;
