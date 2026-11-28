import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useChickenStore } from './store/chickenStore';

export function useChickenHistory(): UnifiedRound[] {
  const history = useChickenStore((s) => s.history);
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'chicken',
        gameName: 'Chicken',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
