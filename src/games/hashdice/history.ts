import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useHashDiceStore } from './store/hashDiceStore';

export function useHashDiceHistory(): UnifiedRound[] {
  const history = useHashDiceStore((s) => s.history);
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'hashdice',
        gameName: 'Hash Dice',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
