import { useMemo } from 'react';
import { games } from '@games/installedGames';
import { useIsDemoSession } from '@games/core/platform';
import type { UnifiedRound } from '@games/types';

export type { UnifiedRound } from '@games/types';

/**
 * Every game's rounds, newest first. `includeDemo` keeps the demo rounds in demo mode (the
 * in-game All Bets tab, which follows the mode like My Bets does).
 */
export function useUnifiedHistory({ includeDemo = false }: { includeDemo?: boolean } = {}): UnifiedRound[] {
  const perGame = games.map((g) => g.useHistory());
  const isDemo = useIsDemoSession();

  return useMemo(() => {
    // Demo rounds are discarded in the frontend: they never show up in the
    // account-wide transactions ledger, only real bets do.
    if (isDemo && !includeDemo) return [];
    const all: UnifiedRound[] = [];
    for (const rows of perGame) all.push(...rows);
    all.sort((a, b) => b.timestamp - a.timestamp);
    return all;
  }, [perGame, isDemo, includeDemo]);
}

export interface UnifiedStats {
  total: number;
  wins: number;
  losses: number;
  pushes: number;
  winRate: number;
  totalWagered: number;
  totalReturned: number;
  netProfit: number;
  biggestWin: number;
  biggestMultiplier: number;
  perGame: Record<string, { played: number; profit: number; gameName: string }>;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Totals over `useUnifiedHistory` (same `includeDemo` option). */
export function useUnifiedStats({ includeDemo = false }: { includeDemo?: boolean } = {}): UnifiedStats {
  const history = useUnifiedHistory({ includeDemo });
  return useMemo(() => {
    let total = 0;
    let wins = 0;
    let losses = 0;
    let pushes = 0;
    let totalWagered = 0;
    let totalReturned = 0;
    let biggestWin = 0;
    let biggestMultiplier = 0;
    const perGame: UnifiedStats['perGame'] = {};

    for (const r of history) {
      total++;
      if (r.outcome === 'win') wins++;
      else if (r.outcome === 'push') pushes++;
      else losses++;

      totalWagered += r.bet;
      totalReturned += r.payout;

      const net = r.payout - r.bet;
      if (net > biggestWin) biggestWin = net;
      if (r.multiplier > biggestMultiplier) biggestMultiplier = r.multiplier;

      if (!perGame[r.gameId]) {
        perGame[r.gameId] = { played: 0, profit: 0, gameName: r.gameName };
      }
      perGame[r.gameId].played++;
      perGame[r.gameId].profit += net;
    }

    const decided = wins + losses;
    const winRate = decided > 0 ? Math.round((wins / decided) * 100) : 0;

    for (const k of Object.keys(perGame)) {
      perGame[k].profit = round2(perGame[k].profit);
    }

    return {
      total,
      wins,
      losses,
      pushes,
      winRate,
      totalWagered: round2(totalWagered),
      totalReturned: round2(totalReturned),
      netProfit: round2(totalReturned - totalWagered),
      biggestWin: round2(biggestWin),
      biggestMultiplier: round2(biggestMultiplier),
      perGame,
    };
  }, [history]);
}
