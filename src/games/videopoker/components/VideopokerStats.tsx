import { useMemo } from 'react';
import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useVideopokerStore } from '../store/videopokerStore';
import { HAND_SHORT_LABEL } from '../utils/videopoker';

export function VideopokerStats() {
  const status = useVideopokerStore((s) => s.status);
  const holds = useVideopokerStore((s) => s.holds);
  const betInput = useVideopokerStore((s) => s.betInput);
  const bet = useVideopokerStore((s) => s.bet);
  const lastResult = useVideopokerStore((s) => s.lastResult);
  const history = useVideopokerStore((s) => s.history);

  const isChoosing = status === 'choosing';
  const activeBet = isChoosing ? bet : betInput;

  const handLabel = lastResult ? HAND_SHORT_LABEL[lastResult.handRank] : '—';
  const multiplier = lastResult?.multiplier ?? 0;
  const payout = lastResult ? (lastResult.kind === 'loss' ? 0 : lastResult.amount) : 0;

  const heldCount = holds.filter(Boolean).length;

  const bestMultiplier = useMemo(
    () => history.reduce((m, r) => Math.max(m, r.multiplier), 0),
    [history],
  );

  return (
    <StatsPanel live={isChoosing}>
      <StatTile
        label="Hand"
        value={isChoosing ? `${heldCount}/5 held` : handLabel}
        tone={
          isChoosing
            ? 'info'
            : multiplier >= 25
              ? 'gold'
              : multiplier > 1
                ? 'success'
                : multiplier === 1
                  ? 'info'
                  : 'muted'
        }
        hint={isChoosing ? 'Tap cards on board' : 'Last result'}
      />
      <StatTile
        label="Multiplier"
        value={lastResult ? formatMultiplier(multiplier) : '—'}
        tone={multiplier >= 25 ? 'gold' : multiplier > 1 ? 'success' : 'muted'}
        hint={isChoosing ? 'Draw to settle' : 'On last hand'}
      />
      <StatTile
        label="Payout"
        value={`$${formatMoney(payout)}`}
        tone={payout > activeBet ? 'gold' : payout === activeBet ? 'info' : 'muted'}
        hint={isChoosing ? `Bet $${formatMoney(bet)}` : 'Banked on last'}
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `Across ${history.length} round${history.length === 1 ? '' : 's'}`
            : 'No rounds yet'
        }
      />
    </StatsPanel>
  );
}
