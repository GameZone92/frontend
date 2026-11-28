import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { FairRoundSnapshot } from './types';

const MAX_ROUNDS = 300;

interface FairRoundState {
  rounds: Record<string, FairRoundSnapshot>;
  /** Ids, oldest first (for eviction). */
  order: string[];
  put: (snapshot: FairRoundSnapshot) => void;
}

/**
 * Snapshots of recent rounds, keyed by round id, so a history row can open the
 * exact picture of the round even after a reload. The same payload is posted
 * to the server (see `record.ts`); this store is the local copy.
 */
export const useFairRoundStore = create<FairRoundState>()(
  persist(
    (set) => ({
      rounds: {},
      order: [],
      put: (snapshot) =>
        set((s) => {
          const rounds = { ...s.rounds, [snapshot.id]: snapshot };
          const order = [...s.order.filter((id) => id !== snapshot.id), snapshot.id];
          while (order.length > MAX_ROUNDS) {
            const evicted = order.shift();
            if (evicted) delete rounds[evicted];
          }
          return { rounds, order };
        }),
    }),
    { name: 'winpeer-fair-rounds', partialize: (s) => ({ rounds: s.rounds, order: s.order }) },
  ),
);

export function getFairSnapshot(id: string): FairRoundSnapshot | undefined {
  return useFairRoundStore.getState().rounds[id];
}
