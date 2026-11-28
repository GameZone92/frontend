import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useBlackjackStore } from '../store/blackjackStore';
import { handValue } from '../utils/blackjack';

export function BlackjackStats() {
  const status = useBlackjackStore((s) => s.status);
  const playerHand = useBlackjackStore((s) => s.playerHand);
  const dealerHand = useBlackjackStore((s) => s.dealerHand);
  const dealerHoleHidden = useBlackjackStore((s) => s.dealerHoleHidden);
  const bet = useBlackjackStore((s) => s.bet);
  const doubled = useBlackjackStore((s) => s.doubled);
  const history = useBlackjackStore((s) => s.history);

  const playerTotal = handValue(playerHand).total;
  const visibleDealer = dealerHoleHidden ? dealerHand.slice(0, 1) : dealerHand;
  const dealerTotal = handValue(visibleDealer).total;
  const stake = doubled ? bet * 2 : bet;

  const inRound = status !== 'idle';

  const winStats = useMemo(() => {
    if (history.length === 0) return { wins: 0, rate: 0 };
    const wins = history.filter(
      (r) =>
        r.outcome === 'player-win' ||
        r.outcome === 'dealer-bust' ||
        r.outcome === 'player-blackjack',
    ).length;
    return { wins, rate: Math.round((wins / history.length) * 100) };
  }, [history]);

  return (
    <StatsPanel live={inRound}>
      <StatTile
        label="Your total"
        value={playerHand.length === 0 ? '—' : String(playerTotal)}
        tone={
          playerTotal > 21
            ? 'danger'
            : playerTotal === 21
              ? 'gold'
              : playerTotal > 0
                ? 'info'
                : 'muted'
        }
        hint={
          inRound
            ? `${playerHand.length} card${playerHand.length === 1 ? '' : 's'}`
            : 'On last hand'
        }
      />
      <StatTile
        label="Dealer"
        value={
          dealerHand.length === 0
            ? '—'
            : dealerHoleHidden
              ? `${dealerTotal} + ?`
              : String(dealerTotal)
        }
        tone={dealerTotal > 21 ? 'success' : dealerTotal >= 17 ? 'danger' : 'muted'}
        hint={
          dealerHoleHidden
            ? 'Hole hidden'
            : dealerHand.length === 0
              ? 'Awaiting deal'
              : `${dealerHand.length} card${dealerHand.length === 1 ? '' : 's'}`
        }
      />
      <StatTile
        label="Stake"
        value={`$${formatMoney(stake)}`}
        tone={stake > 0 ? 'success' : 'muted'}
        hint={doubled ? 'Doubled · 2× bet' : inRound ? 'In play' : 'Set bet then Deal'}
      />
      <StatTile
        label="Win rate"
        value={history.length > 0 ? `${winStats.rate}%` : '—'}
        tone={winStats.rate >= 50 ? 'gold' : winStats.rate > 0 ? 'info' : 'muted'}
        hint={history.length > 0 ? `${winStats.wins}/${history.length} hands` : 'Play to start'}
      />
    </StatsPanel>
  );
}
