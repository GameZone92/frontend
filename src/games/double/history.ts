import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useDoubleStore } from './store/doubleStore';

export function useDoubleHistory(): UnifiedRound[] {
  const history = useDoubleStore((s) => s.history);
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'double',
        gameName: 'Double',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
