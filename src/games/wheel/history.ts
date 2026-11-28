import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useWheelStore } from './store/wheelStore';

export function useWheelHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useWheelStore((s) => s.demoHistory);
  const realHistory = useWheelStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'wheel',
        gameName: 'Wheel',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
