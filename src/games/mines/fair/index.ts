import { lazy } from 'react';

import {
  makeSnapshot,
  registerFairGame,
  storedSnapshot,
  type FairRoundSnapshot,
  type FairSeedInfo,
} from '../../core/fair';
import { MINES_THEME } from '../theme';
import type { MinesRound } from '../types';
import { generateMines } from '../utils/mines';

/** What the mines frame needs to redraw a round. */
export interface MinesFairResult {
  mineCount: number;
  /** Mine positions (0–24). Empty when unknown. */
  mines: number[];
  /** Safe tiles the player revealed. */
  revealed: number[];
  /** Tile that blew up, or null (cashed out / unknown). */
  detonatedAt: number | null;
}

export const MINES_GAME_ID = 'mines';
export const MINES_GAME_NAME = 'Mines';

export const minesFair = registerFairGame<MinesFairResult>({
  id: MINES_GAME_ID,
  name: MINES_GAME_NAME,
  theme: MINES_THEME,
  Frame: lazy(() => import('./MinesFairFrame').then((m) => ({ default: m.MinesFairFrame }))),
  verify: (random, base) => {
    const mineCount = base?.mineCount ?? 5;
    const mines = generateMines(mineCount, random);
    // The player's picks are replayed against the regenerated layout.
    const picks = base ? [...base.revealed, ...(base.detonatedAt != null ? [base.detonatedAt] : [])] : [];
    const detonatedAt = picks.find((i) => mines.includes(i)) ?? null;
    return {
      mineCount,
      mines,
      revealed: picks.filter((i) => !mines.includes(i)),
      detonatedAt,
    };
  },
  fingerprint: (r) => r.mines.join(','),
  describe: (r) => `${r.mineCount} mines`,
});

/** Splits a server `revealed_tiles` list into safe picks and the detonated tile. */
export function splitRevealed(revealed: number[], mines: number[]) {
  const detonatedAt = revealed.find((i) => mines.includes(i)) ?? null;
  return { revealed: revealed.filter((i) => !mines.includes(i)), detonatedAt };
}

/** Snapshot of a history row. Server rows carry the layout and the seeds; local rows use the stored snapshot. */
export function minesRoundSnapshot(r: MinesRound): FairRoundSnapshot<MinesFairResult> {
  const stored = storedSnapshot<MinesFairResult>(r.id);
  const known = r.mines != null && r.revealed != null;
  if (!known && stored) return stored;

  const mines = r.mines ?? [];
  const split = known ? splitRevealed(r.revealed ?? [], mines) : { revealed: [], detonatedAt: null };
  const seeds: FairSeedInfo | null = r.fairSeeds
    ? { ...r.fairSeeds, source: 'server' }
    : (stored?.seeds ?? null);

  return makeSnapshot<MinesFairResult>({
    id: r.id,
    gameId: MINES_GAME_ID,
    gameName: MINES_GAME_NAME,
    placedAt: r.timestamp,
    placedBy: stored?.placedBy,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    seeds,
    result: { mineCount: r.mineCount, mines, revealed: split.revealed, detonatedAt: split.detonatedAt },
    complete: known,
  });
}
