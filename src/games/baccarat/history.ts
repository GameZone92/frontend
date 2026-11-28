import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useBaccaratStore } from './store/baccaratStore';
import { useIsDemoSession } from '../core/platform';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useBaccaratHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useBaccaratStore((s) => s.history);
  const demoHistory = useBaccaratStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => {
        const stake = r.totalStake;
        const mult = stake > 0 ? round2(r.payout / stake) : 0;
        const outcome: 'win' | 'loss' | 'push' =
          r.payout > stake ? 'win' : r.payout === stake ? 'push' : 'loss';
        return {
          id: r.id,
          gameId: 'baccarat',
          gameName: 'Baccarat',
          bet: stake,
          multiplier: mult,
          outcome,
          payout: r.payout,
          timestamp: r.timestamp,
          serverSeed: r.serverSeed,
          serverSeedHash: r.serverSeedHash,
          clientSeed: r.clientSeed,
          nonce: r.nonce,
        };
      }),
    [history],
  );
}
