import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useScratchStore } from './store/scratchStore';
import { useIsDemoSession } from '../core';

export function useScratchHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useScratchStore((s) => s.demoHistory);
  const realHistory = useScratchStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'scratch',
        gameName: 'Scratch Cards',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
        serverSeed: r.serverSeed,
        serverSeedHash: r.serverSeedHash,
        clientSeed: r.clientSeed,
        nonce: r.nonce,
      })),
    [history],
  );
}
