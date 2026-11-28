import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { DRAGON_TOWER_THEME } from '../theme';
import type { DragonTowerDifficulty, DragonTowerRound, DragonTowerRow } from '../types';
import { generateDragonTower } from '../utils/dragonTower';

export interface DragonTowerFairResult {
  difficulty: DragonTowerDifficulty;
  rows: DragonTowerRow[];
  rowsCleared: number;
  detonatedAt: number | null;
}

export const DRAGON_TOWER_GAME_ID = 'dragon-tower';
export const DRAGON_TOWER_GAME_NAME = 'Dragon Tower';

export const dragonTowerFair = registerFairGame<DragonTowerFairResult>({
  id: DRAGON_TOWER_GAME_ID,
  name: DRAGON_TOWER_GAME_NAME,
  theme: DRAGON_TOWER_THEME,
  Frame: lazy(() =>
    import('./DragonTowerFairFrame').then((m) => ({ default: m.DragonTowerFairFrame })),
  ),
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'medium';
    const layout = generateDragonTower(difficulty, random);
    const rows: DragonTowerRow[] = layout.map((row, i) => ({
      ...row,
      picked: base?.rows?.[i]?.picked ?? null,
    }));
    let rowsCleared = 0;
    let detonatedAt: number | null = null;
    for (let i = 0; i < rows.length; i += 1) {
      const picked = rows[i]!.picked;
      if (picked == null) break;
      if (rows[i]!.mines.includes(picked)) {
        detonatedAt = i;
        break;
      }
      rowsCleared += 1;
    }
    const trimmed = rows.map((row, i) =>
      detonatedAt != null && i > detonatedAt ? { ...row, picked: null } : row,
    );
    return { difficulty, rows: trimmed, rowsCleared, detonatedAt };
  },
  fingerprint: (r) => r.rows.map((row) => row.mines.join('+')).join(','),
  describe: (r) =>
    `${r.difficulty} · ${r.rowsCleared} row${r.rowsCleared === 1 ? '' : 's'} cleared`,
});

export function dragonTowerRoundSnapshot(
  round: DragonTowerRound,
): FairRoundSnapshot<DragonTowerFairResult> {
  const seeds =
    round.serverSeedHash && round.clientSeed
      ? {
          serverSeedHash: round.serverSeedHash,
          serverSeed: round.serverSeed ?? null,
          clientSeed: round.clientSeed,
          nonce: round.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(round.id, () => ({
    id: round.id,
    gameId: DRAGON_TOWER_GAME_ID,
    gameName: DRAGON_TOWER_GAME_NAME,
    placedAt: round.timestamp,
    bet: round.bet,
    multiplier: round.outcome === 'loss' ? 0 : round.multiplier,
    payout: round.outcome === 'loss' ? 0 : round.payout,
    outcome: round.outcome,
    result: {
      difficulty: round.difficulty,
      rows: round.rows ?? [],
      rowsCleared: round.rowsCleared,
      detonatedAt: round.outcome === 'loss' ? round.rowsCleared : null,
    },
    seeds,
    complete: round.rows != null,
  }));
}
