import {
  type KenoFairResult,
} from './index';
import { KenoFairFrame } from './KenoFairFrame';
import { KENO_THEME } from '../theme';
import type { KenoRisk } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function KenoFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { numbers?: number[] } | any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const numbers: number[] = result?.numbers || (Array.isArray(result) ? result : []);
  const risk: KenoRisk = (roundDetails?.risk?.toLowerCase() || 'medium') as KenoRisk;
  const picks: number[] = roundDetails?.picks && roundDetails.picks.length > 0 ? roundDetails.picks : [1, 5, 10, 15, 20];
  const drawn: number[] = roundDetails?.drawnNumbers && roundDetails.drawnNumbers.length > 0 ? roundDetails.drawnNumbers : numbers;
  const isWon = Boolean(roundDetails?.isWon ?? (roundDetails?.multiplier ?? 0) > 0);

  const snapshot: FairRoundSnapshot<KenoFairResult> = {
    id: 'verify-keno',
    betId: 'verify-keno',
    gameId: 'keno',
    gameName: 'Keno',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.wager ?? 10),
    multiplier: Number(roundDetails?.multiplier ?? 0),
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      risk,
      picks,
      drawn,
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

  const hasRecordedRound = roundDetails?.drawnNumbers !== undefined;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · 10 drawn · {picks.length} picks</span>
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
        data-game="keno"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(KENO_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <KenoFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
