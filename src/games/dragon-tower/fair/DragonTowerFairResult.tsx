import { DragonTowerFairFrame } from './DragonTowerFairFrame';
import { DRAGON_TOWER_THEME } from '../theme';
import type { DragonTowerFairResult } from './index';
import type { DragonTowerDifficulty, DragonTowerRow } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function DragonTowerFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const difficulty: DragonTowerDifficulty = (
    roundDetails?.difficulty ||
    (seeds as any)?.options?.difficulty ||
    (seeds as any)?.difficulty ||
    'medium'
  ).toLowerCase() as DragonTowerDifficulty;
  const isWon =
    roundDetails?.isWon ??
    (roundDetails?.status === 'CASHED_OUT' ||
      roundDetails?.status === 'COMPLETED');
  const multiplierNumber = isWon ? Number(roundDetails?.multiplier ?? 1.0) : 0;
  const rowsCleared = Math.max(0, Number(roundDetails?.currentRound ?? (isWon ? 9 : 0)));
  const rows: DragonTowerRow[] = roundDetails?.rows ?? result?.rows ?? [];

  const snapshot: FairRoundSnapshot<DragonTowerFairResult> = {
    id: 'verify-dragon-tower',
    betId: 'verify-dragon-tower',
    gameId: 'dragon-tower',
    gameName: 'Dragon Tower',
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
      detonatedAt: isWon ? null : rowsCleared,
    },
    seeds: seeds
      ? {
          serverSeedHash: '',
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
          source: 'server',
        }
      : null,
  };

  return (
    <div
      {...{ [GAME_SKIN_ATTR]: 'dragon-tower' }}
      style={themeStyle(DRAGON_TOWER_THEME)}
      className={cn(
        'flex w-full flex-col items-center justify-center p-4 frame-sm:p-6',
        'bg-(--g-stage) text-(--g-text)',
      )}
    >
      <DragonTowerFairFrame snapshot={snapshot} />
    </div>
  );
}
