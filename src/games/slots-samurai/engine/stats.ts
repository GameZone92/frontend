import type { FreeSpinsState } from './freeSpins';
import type { SpinRound } from './session';

/** Running statistics, kept apart for the base game and Free Spins. */
export interface SlotStats {
  base: {
    spins: number;
    wagered: number;
    /** Line wins of paid spins. */
    won: number;
    /** Paid spins with a line win. */
    hits: number;
    biggestWin: number;
    /** Biggest line win of a paid spin, in multiples of its bet. */
    biggestWinX: number;
  };
  freeSpins: {
    rounds: number;
    spins: number;
    retriggers: number;
    won: number;
    bestRound: number;
  };
}

export const emptyStats = (): SlotStats => ({
  base: { spins: 0, wagered: 0, won: 0, hits: 0, biggestWin: 0, biggestWinX: 0 },
  freeSpins: { rounds: 0, spins: 0, retriggers: 0, won: 0, bestRound: 0 },
});

const money = (n: number) => Math.round(n * 100) / 100;

export function applySpin(stats: SlotStats, round: SpinRound): SlotStats {
  if (round.mode === 'free') {
    return {
      ...stats,
      freeSpins: {
        ...stats.freeSpins,
        spins: stats.freeSpins.spins + 1,
        retriggers: stats.freeSpins.retriggers + (round.retriggerAdded > 0 ? 1 : 0),
        won: money(stats.freeSpins.won + round.win),
      },
    };
  }
  return {
    ...stats,
    base: {
      spins: stats.base.spins + 1,
      wagered: money(stats.base.wagered + round.cost),
      won: money(stats.base.won + round.win),
      hits: stats.base.hits + (round.outcome.lineWins.length > 0 ? 1 : 0),
      biggestWin: Math.max(stats.base.biggestWin, round.win),
      biggestWinX: Math.max(stats.base.biggestWinX, round.bet > 0 ? round.win / round.bet : 0),
    },
  };
}

/** A Free Spins round has ended (its spins were counted one by one by `applySpin`). */
export function applyFreeSpinsRound(stats: SlotStats, round: FreeSpinsState): SlotStats {
  return {
    ...stats,
    freeSpins: {
      ...stats.freeSpins,
      rounds: stats.freeSpins.rounds + 1,
      bestRound: Math.max(stats.freeSpins.bestRound, round.totalWin),
    },
  };
}

export interface StatsTotals {
  wagered: number;
  won: number;
  net: number;
  /** Returned ÷ wagered (null before the first paid spin). */
  rtp: number | null;
  hitRate: number | null;
}

export function totalsOf(stats: SlotStats): StatsTotals {
  const won = money(stats.base.won + stats.freeSpins.won);
  const wagered = stats.base.wagered;
  return {
    wagered,
    won,
    net: money(won - wagered),
    rtp: wagered > 0 ? won / wagered : null,
    hitRate: stats.base.spins > 0 ? stats.base.hits / stats.base.spins : null,
  };
}
