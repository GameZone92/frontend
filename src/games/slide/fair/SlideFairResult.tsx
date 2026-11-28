import { SlideFairFrame } from './SlideFairFrame';
import { SLIDE_THEME } from '../theme';
import type { SlideFairResult } from './index';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle } from '../../core';

export function SlideFairResultView({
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
}) {
  const multiplier = result?.multiplier ?? roundDetails?.multiplier ?? 1.0;
  const rolled = Number(multiplier) || 1.0;
  const target = roundDetails?.target ?? 2.0;
  const won = rolled >= target;
  const payoutMultiplier = won ? target : 0;

  const snapshot: FairRoundSnapshot<SlideFairResult> = {
    id: 'verify-slide',
    betId: 'verify-slide',
    gameId: 'slide',
    gameName: 'Slide',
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
    <div
      style={themeStyle(SLIDE_THEME)}
      className={cn(
        'relative flex w-full flex-col items-center justify-center p-4',
        'rounded-xl border border-white/5 bg-[#0f212e]',
      )}
    >
      <SlideFairFrame snapshot={snapshot} />
    </div>
  );
}
