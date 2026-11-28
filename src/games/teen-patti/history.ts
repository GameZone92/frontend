import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useTeenPattiStore } from './store/teenPattiStore';
import { useIsDemoSession } from '../core/platform';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useTeenPattiHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useTeenPattiStore((s) => s.history);
  const demoHistory = useTeenPattiStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'teen-patti',
        gameName: 'Teen Patti',
        bet: r.totalStake,
        multiplier: r.totalStake > 0 ? round2(r.payout / r.totalStake) : 0,
        outcome: r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'push' : 'loss',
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
