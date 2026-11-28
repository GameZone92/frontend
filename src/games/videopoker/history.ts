import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useVideopokerStore } from './store/videopokerStore';
import { useIsDemoSession } from '../core/platform';

export function useVideopokerHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useVideopokerStore((s) => s.history);
  const demoHistory = useVideopokerStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'videopoker',
        gameName: 'Video Poker',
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
