import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useFishPrawnCrabStore } from './store/fishPrawnCrabStore';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useFishPrawnCrabHistory(): UnifiedRound[] {
  const history = useFishPrawnCrabStore((s) => s.history);

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'fish-prawn-crab',
        gameName: 'Fish Prawn Crab',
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
