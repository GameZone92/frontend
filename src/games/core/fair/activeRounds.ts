import { useMemo } from 'react';
import { create } from 'zustand';

import { onDemoModeChange } from '../platform';

interface ActiveEntry {
  /** Rounds of this game still in progress (several plinko balls can be in flight). */
  count: number;
  /** Ids of in-progress rounds that already have one (server rounds). */
  ids: string[];
}

interface ActiveRoundsState {
  byGame: Record<string, ActiveEntry>;
}

/**
 * Rounds that have started but not settled, per game. In memory only: a page
 * reload ends every local round, and server games re-mark theirs when they
 * hydrate an active game.
 *
 * Two rules depend on it:
 * - the seed pair cannot be rotated while a round is in progress (rotating
 *   reveals the server seed, which would give away the rest of that round);
 * - history tables hide rows of rounds that are still in progress.
 */
export const useActiveRoundsStore = create<ActiveRoundsState>()(() => ({ byGame: {} }));

/** Marks one round of `gameId` as in progress (optionally with its round id). */
export function markFairRoundActive(gameId: string, roundId?: string | null): void {
  useActiveRoundsStore.setState((s) => {
    const cur = s.byGame[gameId] ?? { count: 0, ids: [] };
    if (roundId && cur.ids.includes(roundId)) {
      return s;
    }
    const ids = roundId ? [...cur.ids, roundId] : cur.ids;
    return { byGame: { ...s.byGame, [gameId]: { count: cur.count + 1, ids } } };
  });
}

/** Marks one round of `gameId` as finished (settled, abandoned or failed). */
export function finishFairRound(gameId: string, roundId?: string | null): void {
  useActiveRoundsStore.setState((s) => {
    const cur = s.byGame[gameId];
    if (!cur) return s;
    const ids = roundId ? cur.ids.filter((id) => id !== roundId) : cur.ids;
    const count = Math.max(0, cur.count - 1);
    const next = { ...s.byGame };
    if (count === 0 || (roundId && ids.length === 0)) delete next[gameId];
    else next[gameId] = { count: Math.min(count, ids.length || 1), ids };
    return { byGame: next };
  });
}

/** Ends every in-progress round of `gameId` (store reset). */
export function clearFairRoundsFor(gameId: string): void {
  useActiveRoundsStore.setState((s) => {
    if (!s.byGame[gameId]) return s;
    const next = { ...s.byGame };
    delete next[gameId];
    return { byGame: next };
  });
}

export function activeFairGameIds(): string[] {
  return Object.keys(useActiveRoundsStore.getState().byGame);
}

/** Ids of games with a round in progress. */
export function useActiveFairGameIds(): string[] {
  const byGame = useActiveRoundsStore((s) => s.byGame);
  return useMemo(() => Object.keys(byGame), [byGame]);
}

/** Round ids that are still in progress (their history rows must stay hidden). */
export function usePendingRoundIds(): ReadonlySet<string> {
  const byGame = useActiveRoundsStore((s) => s.byGame);
  return useMemo(() => new Set(Object.values(byGame).flatMap((e) => e.ids)), [byGame]);
}

// Switching demo mode resets every game store, which ends their rounds.
onDemoModeChange(() => {
  useActiveRoundsStore.setState({ byGame: {} });
});
