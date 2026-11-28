import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useBlackjackStore } from './store/blackjackStore';
import { useIsDemoSession } from '../core/platform';

const round2 = (n: number) => Math.round(n * 100) / 100;

export function useBlackjackHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useBlackjackStore((s) => s.history);
  const demoHistory = useBlackjackStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => {
        const stake = r.doubled ? r.bet * 2 : r.bet;
        const mult = stake > 0 ? round2(r.payout / stake) : 0;
        const outcome: 'win' | 'loss' | 'push' =
          r.outcome === 'push'
            ? 'push'
            : r.outcome === 'player-blackjack' ||
                r.outcome === 'player-win' ||
                r.outcome === 'dealer-bust'
              ? 'win'
              : 'loss';
        return {
          id: r.id,
          gameId: 'blackjack',
          gameName: 'Blackjack',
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
