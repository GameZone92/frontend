import { PlinkoFairFrame } from './PlinkoFairFrame';
import { PLINKO_THEME } from '../theme';
import type { PlinkoFairResult } from './index';
import { multipliersFor, riskLabel } from '../utils/plinko';
import type { PlinkoRisk } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { createFairRandom } from '../../core/fair/engine';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function PlinkoFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { rows?: number; slotIndex?: number } | any;
  roundDetails?: {
    rows?: number;
    risk?: PlinkoRisk;
    slotIndex?: number;
    multiplier?: number;
    isWon?: boolean;
    bet?: number;
    payout?: number;
  };
  seeds?: SeedInput;
}) {
  const calculatedRows = Number(result?.rows ?? 16);
  const calculatedSlotIndex = Number(result?.slotIndex ?? 0);
  const rows = roundDetails?.rows ?? calculatedRows ?? 16;
  const risk: PlinkoRisk = (roundDetails?.risk as PlinkoRisk) ?? 'medium';

  let slotIndex = calculatedSlotIndex;
  if (seeds?.serverSeed && seeds?.clientSeed) {
    try {
      const rand = createFairRandom({
        serverSeed: seeds.serverSeed,
        clientSeed: seeds.clientSeed,
        nonce: Number(seeds.nonce) || 0,
      });
      let rights = 0;
      for (let i = 0; i < rows; i++) {
        if (rand() >= 0.5) rights++;
      }
      slotIndex = rights;
    } catch {}
  }

  const multipliers = multipliersFor(risk, rows);
  const multiplier = roundDetails?.multiplier ?? multipliers[slotIndex] ?? 1.0;
  const won = multiplier >= 1;

  const snapshot: FairRoundSnapshot<PlinkoFairResult> = {
    id: 'verify-plinko',
    betId: 'verify-plinko',
    gameId: 'plinko',
    gameName: 'Plinko',
    placedBy: null,
    placedAt: Date.now(),
    bet: roundDetails?.bet ?? 10,
    multiplier,
    payout: (roundDetails?.bet ?? 10) * multiplier,
    outcome: won ? 'win' : 'loss',
    complete: true,
    result: {
      rows,
      risk,
      slotIndex,
    },
    seeds: seeds
      ? {
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: Number(seeds.nonce) || 0,
          serverSeedHash: '',
          source: 'server' as const,
        }
      : null,
  };

  const hasRecordedRound = roundDetails?.slotIndex !== undefined;
  const matchesRound = hasRecordedRound
    ? Number(roundDetails.slotIndex) === slotIndex
    : null;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      {/* Verification caption pill bar matching other games */}
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · {riskLabel(risk)} · {rows} rows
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

      <div
        data-game="plinko"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(PLINKO_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <PlinkoFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
