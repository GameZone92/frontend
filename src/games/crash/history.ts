import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useCrashStore } from './store/crashStore';

export function useCrashHistory(): UnifiedRound[] {
  const history = useCrashStore((s) => s.history);
  return useMemo(() => {
    return history.map((r) => ({
      id: r.id,
      gameId: 'crash',
      gameName: 'Crash',
      bet: r.bet,
      multiplier: r.cashedOutAt ?? 0,
      outcome: r.cashedOutAt != null ? ('win' as const) : ('loss' as const),
      payout: r.payout,
      timestamp: r.timestamp,
    }));
  }, [history]);
}
