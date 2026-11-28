import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { TOWER_THEME } from '../theme';
import type { TowerDifficulty, TowerRound, TowerRow } from '../types';
import { generateTower } from '../utils/tower';

/** What the tower frame needs to redraw a round. */
export interface TowerFairResult {
  difficulty: TowerDifficulty;
  /** Every row's mines and the column the player picked (empty when unknown). */
  rows: TowerRow[];
  rowsCleared: number;
  /** Row the player stepped on a mine, or null (cashed out). */
  detonatedAt: number | null;
}

export const TOWER_GAME_ID = 'tower';
export const TOWER_GAME_NAME = 'Tower';

export const towerFair = registerFairGame<TowerFairResult>({
  id: TOWER_GAME_ID,
  name: TOWER_GAME_NAME,
  theme: TOWER_THEME,
  Frame: lazy(() => import('./TowerFairFrame').then((m) => ({ default: m.TowerFairFrame }))),
  verify: (random, base) => {
    const difficulty = base?.difficulty ?? 'medium';
    const layout = generateTower(difficulty, random);
    // Replay the player's picks, row by row, against the regenerated layout.
    const rows: TowerRow[] = layout.map((row, i) => ({ ...row, picked: base?.rows[i]?.picked ?? null }));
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
    // Picks past the bust are dropped so the picture stays consistent.
    const trimmed = rows.map((row, i) =>
      detonatedAt != null && i > detonatedAt ? { ...row, picked: null } : row,
    );
    return { difficulty, rows: trimmed, rowsCleared, detonatedAt };
  },
  fingerprint: (r) => r.rows.map((row) => row.mines.join('+')).join(','),
  describe: (r) => `${r.difficulty} · ${r.rowsCleared} row${r.rowsCleared === 1 ? '' : 's'} cleared`,
});

export function towerRoundSnapshot(r: TowerRound): FairRoundSnapshot<TowerFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: 'server' as const,
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: TOWER_GAME_ID,
    gameName: TOWER_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'loss' ? 0 : r.multiplier,
    payout: r.outcome === 'loss' ? 0 : r.payout,
    outcome: r.outcome,
    result: {
      difficulty: r.difficulty,
      rows: r.rows ?? [],
      rowsCleared: r.rowsCleared,
      detonatedAt: r.outcome === 'loss' ? (r.detonatedAt ?? r.rowsCleared) : null,
    },
    seeds,
    complete: r.rows != null,
  }));
}
