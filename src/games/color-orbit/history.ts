import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useColorOrbitStore } from './store/colorOrbitStore';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useColorOrbitHistory(): UnifiedRound[] {
  const history = useColorOrbitStore((s) => s.history);

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'color-orbit',
        gameName: 'Ring of Fortune',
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
