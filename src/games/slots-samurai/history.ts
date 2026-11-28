import { useMemo } from 'react';
import { useIsDemoSession } from '../core/platform';
import type { UnifiedRound } from '../core/types';
import { SLOTS_SAMURAI_GAME_ID, SLOTS_SAMURAI_GAME_NAME } from './fair';
import { useSlotsSamuraiStore } from './store/slotsSamuraiStore';

export function useSlotsSamuraiHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const records = useSlotsSamuraiStore((s) => (isDemo ? s.demoHistory : s.history));
  return useMemo(
    () =>
      records.map((r) => ({
        id: r.id,
        gameId: SLOTS_SAMURAI_GAME_ID,
        gameName: SLOTS_SAMURAI_GAME_NAME,
        bet: r.cost,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.win,
        timestamp: r.timestamp,
      })),
    [records],
  );
}
