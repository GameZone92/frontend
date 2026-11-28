import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useSlideStore } from './store/slideStore';

export function useSlideHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useSlideStore((s) => s.demoHistory);
  const realHistory = useSlideStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'slide',
        gameName: 'Slide',
        bet: r.bet,
        multiplier: r.outcome === 'win' ? r.target : 0,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
