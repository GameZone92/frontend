import { TowerFairFrame } from './TowerFairFrame';
import { TOWER_THEME } from '../theme';
import type { TowerFairResult } from './index';
import type { TowerDifficulty, TowerRow } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function TowerFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const trapLayout = result?.trapLayout ?? roundDetails?.towerLayout ?? [];
  const difficulty: TowerDifficulty = (
    roundDetails?.difficulty ||
    (seeds as any)?.options?.difficulty ||
    (seeds as any)?.difficulty ||
    'medium'
  ).toLowerCase() as TowerDifficulty;
  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'CASHED_OUT' || roundDetails?.status === 'COMPLETED');
  const multiplierNumber = isWon ? Number(roundDetails?.multiplier ?? 1.0) : 0;
  const rowsCleared = Math.max(0, Number(roundDetails?.currentRound ?? (isWon ? 9 : 0)));
  const roundsList: any[] = roundDetails?.rounds || [];
  const failedIndex = roundsList.findIndex((r) => r.status === 'FAILED');
  const detonatedAt = roundDetails?.detonatedAt != null
    ? Number(roundDetails.detonatedAt)
    : (isWon ? null : (failedIndex >= 0 ? failedIndex : rowsCleared));
  const recordedLayout: number[][] | undefined = roundDetails?.towerLayout;
  const effectiveLayout: number[][] = (trapLayout && trapLayout.length > 0) ? trapLayout : (recordedLayout ?? []);
  const rows: TowerRow[] = effectiveLayout.map((mines, idx) => ({
    mines,
    picked: roundsList[idx]?.selectedTile ?? null,
  }));

  const snapshot: FairRoundSnapshot<TowerFairResult> = {
    id: 'verify-tower',
    betId: 'verify-tower',
    gameId: 'tower',
    gameName: 'Tower',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.betAmount ?? 10),
    multiplier: isWon ? multiplierNumber : 0,
    payout: isWon ? Number(roundDetails?.payout ?? 0) : 0,
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      difficulty,
      rows,
      rowsCleared,
      detonatedAt,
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

  const hasRecordedRound = roundDetails?.rounds !== undefined || roundDetails?.towerLayout !== undefined || roundDetails?.status !== undefined;
  const matchesRound = hasRecordedRound && recordedLayout && trapLayout && trapLayout.length > 0
    ? JSON.stringify(recordedLayout) === JSON.stringify(trapLayout)
    : hasRecordedRound;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · {difficulty.toUpperCase()} difficulty · 9 rows</span>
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
        data-game="tower"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(TOWER_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <TowerFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default TowerFairResultView;
