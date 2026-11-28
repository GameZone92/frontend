import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useMolesStore } from '../store/molesStore';

export function MolesStats() {
  const history = useMolesStore((state) => state.history);
  const historyCount = useMolesStore((state) => state.historyCount);
  const historyWinCount = useMolesStore((state) => state.historyWinCount);

  const wins = history.filter((round) => round.outcome === 'win');
  const totalBet = history.reduce((sum, round) => sum + round.bet, 0);
  const totalPayout = history.reduce((sum, round) => sum + round.payout, 0);
  const bestMultiplier = wins.reduce((best, round) => Math.max(best, round.multiplier), 0);
  const totalRounds = historyCount || history.length;
  const winCount = historyWinCount || wins.length;
  const winPercentage = totalRounds ? Math.round((winCount / totalRounds) * 100) : 0;
  const netResult = totalPayout - totalBet;

  return (
    <StatsPanel columns={2}>
      <StatTile
        label="Win rate"
        value={totalRounds ? `${winPercentage}%` : '—'}
        tone="info"
        hint={`${winCount} wins from ${totalRounds} rounds`}
      />
      <StatTile
        label="Best multiplier"
        value={bestMultiplier ? formatMultiplier(bestMultiplier) : '—'}
        tone="gold"
        hint="Highest winning round"
      />
      <StatTile
        label="Total bet"
        value={`$${formatMoney(totalBet)}`}
        hint="Across settled rounds"
      />
      <StatTile
        label="Net result"
        value={`${netResult < 0 ? '−' : '+'}$${formatMoney(Math.abs(netResult))}`}
        tone={netResult >= 0 ? 'success' : 'danger'}
        hint="Payouts minus bets"
      />
    </StatsPanel>
  );
}
