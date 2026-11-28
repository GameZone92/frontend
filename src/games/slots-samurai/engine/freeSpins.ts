/**
 * FreeSpinsEngine: the Free Spins round.
 *
 * Three qualifying Scatters award `award` spins at the bet that triggered
 * them. Three more during the round add `retrigger` spins, up to `max` spins
 * awarded in total. Every free-spin win is multiplied by `winMultiplier`.
 */
export interface FreeSpinsConfig {
  award: number;
  retrigger: number;
  /** Most spins one round can award in total. */
  max: number;
  winMultiplier: number;
}

export interface FreeSpinsState {
  /** The bet every free spin is played at (the triggering spin's). */
  bet: number;
  awarded: number;
  played: number;
  remaining: number;
  retriggers: number;
  /** Spins a retrigger could not add because the round hit `max`. */
  forfeited: number;
  totalWin: number;
  biggestWin: number;
}

export function startFreeSpins(bet: number, config: FreeSpinsConfig): FreeSpinsState {
  const awarded = Math.min(config.award, config.max);
  return { bet, awarded, played: 0, remaining: awarded, retriggers: 0, forfeited: 0, totalWin: 0, biggestWin: 0 };
}

/** Adds up to `extra` spins without going over `max` awarded. Returns the new state and how many were added. */
export function awardFreeSpins(
  state: FreeSpinsState,
  extra: number,
  config: FreeSpinsConfig,
): { state: FreeSpinsState; added: number } {
  const added = Math.max(0, Math.min(extra, config.max - state.awarded));
  return {
    added,
    state: {
      ...state,
      awarded: state.awarded + added,
      remaining: state.remaining + added,
      retriggers: state.retriggers + 1,
      forfeited: state.forfeited + (extra - added),
    },
  };
}

/** Uses one spin. Throws when none is left. */
export function consumeFreeSpin(state: FreeSpinsState): FreeSpinsState {
  if (state.remaining <= 0) throw new RangeError('No free spins left');
  return { ...state, remaining: state.remaining - 1, played: state.played + 1 };
}

export function recordFreeSpinWin(state: FreeSpinsState, amount: number): FreeSpinsState {
  return {
    ...state,
    totalWin: roundMoney(state.totalWin + amount),
    biggestWin: Math.max(state.biggestWin, amount),
  };
}

export const freeSpinsComplete = (state: FreeSpinsState): boolean => state.remaining <= 0;

/**
 * Expected number of spins a round plays, given the chance `p` that one free
 * spin retriggers. Exact under the `max` cap (dynamic programming over spins
 * awarded / played).
 */
export function expectedFreeSpins(p: number, config: FreeSpinsConfig): number {
  const start = Math.min(config.award, config.max);
  const memo = new Map<string, number>();
  // expectFrom(awarded, played) = expected spins still to be played from that point.
  const expectFrom = (awarded: number, played: number): number => {
    if (played >= awarded) return 0;
    const key = `${awarded}:${played}`;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const next = Math.min(config.max, awarded + config.retrigger);
    const value = 1 + p * expectFrom(next, played + 1) + (1 - p) * expectFrom(awarded, played + 1);
    memo.set(key, value);
    return value;
  };
  return expectFrom(start, 0);
}

export const roundMoney = (n: number): number => Math.round(n * 100) / 100;
