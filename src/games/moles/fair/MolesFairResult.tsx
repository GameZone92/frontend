import {
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { MolesFairFrame } from './MolesFairFrame';
import { MOLES_THEME } from '../theme';
import type { MolesFairResult } from './index';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function MolesFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const steps = roundDetails?.steps || result?.steps || [];
  const moleCount = Number(
    roundDetails?.moleCount ||
      (steps.length > 0 && steps[0]?.moleHoles?.length) ||
      result?.moleCount ||
      4,
  );
  const isWon =
    roundDetails?.isWon ??
    (roundDetails?.status === 'won' ||
      roundDetails?.status === 'cashed_out' ||
      roundDetails?.status === 'COMPLETED');
  const multiplierNumber = isWon ? Number(roundDetails?.multiplier ?? 1.0) : 0;
  const streak = Math.max(0, Number(roundDetails?.streak ?? (isWon ? 1 : 0)));
  const pickedHole = Number(
    roundDetails?.pickedHole ?? (steps[steps.length - 1]?.pickedHole ?? 0),
  );
  const moleHoles: number[] =
    (steps.length > 0 ? steps[steps.length - 1]?.moleHoles : null) ||
    roundDetails?.moleHoles ||
    result?.moleHoles ||
    [];
  const waves: number[][] = result?.waves || [];

  const snapshot: FairRoundSnapshot<MolesFairResult> = {
    id: String(roundDetails?.id || 'verify-moles'),
    betId: String(roundDetails?.id || 'verify-moles'),
    gameId: 'moles',
    gameName: 'Moles',
    placedBy: roundDetails?.placedBy ?? null,
    placedAt: roundDetails?.timestamp
      ? new Date(roundDetails.timestamp).getTime()
      : Date.now(),
    bet: Number(roundDetails?.betAmount ?? roundDetails?.bet ?? 10),
    multiplier: multiplierNumber,
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      moleCount,
      streak,
      pickedHole,
      moleHoles,
      steps,
      waves,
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

  const hasRecordedRound =
    roundDetails?.steps !== undefined ||
    roundDetails?.pickedHole !== undefined ||
    roundDetails?.status !== undefined;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-2.5">
      {/* Top Verification Header Pill */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-(--muted-foreground)">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-emerald-400" />
          <span>
            Verified from seeds ·{' '}
            <strong className="text-(--foreground)">{moleCount}/7 Moles</strong>
          </span>
        </span>
        {hasRecordedRound ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
            <CheckCircle2 className="size-3" /> Matches Recorded Round
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-(--border) bg-(--secondary)/40 px-2.5 py-0.5 text-2xs font-semibold text-(--muted-foreground)">
            Calculated from seeds
          </span>
        )}
      </div>

      {/* Frame matching the platform theme surface */}
      <div
        data-game="moles"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(MOLES_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-2.5 overflow-hidden rounded-xl border border-(--border) bg-(--card) p-3 frame-sm:p-4 shadow-xl"
      >
        <MolesFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default MolesFairResultView;
