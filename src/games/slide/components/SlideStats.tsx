import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useSlideStore } from '../store/slideStore';
import { winChance } from '../utils/slide';

export function SlideStats() {
  const status = useSlideStore((s) => s.status);
  const betInput = useSlideStore((s) => s.betInput);
  const target = useSlideStore((s) => s.target);

  const chance = winChance(target);
  const profitOnWin = betInput > 0 ? betInput * (target - 1) : 0;

  return (
    <StatsPanel live={status === 'sliding'} columns={2}>
      <StatTile
        label="Win Chance"
        value={`${chance.toFixed(2)}%`}
        tone="info"
        hint={`Target ${target.toFixed(2)}x (98% RTP)`}
      />
      <StatTile
        label="Profit on Win"
        value={`$${formatMoney(profitOnWin)}`}
        tone={profitOnWin > 0 ? 'gold' : 'muted'}
        hint="Bet × (target − 1)"
      />
    </StatsPanel>
  );
}
