import { StatTile, StatsPanel, formatMoney } from '../../core';
import { useLimboStore } from '../store/limboStore';
import { winChance } from '../utils/limbo';

export function LimboStats() {
  const status = useLimboStore((s) => s.status);
  const betInput = useLimboStore((s) => s.betInput);
  const target = useLimboStore((s) => s.target);

  const chance = winChance(target);
  const profitOnWin = betInput > 0 ? betInput * (target - 1) : 0;

  return (
    <StatsPanel live={status === 'rolling'} columns={2}>
      <StatTile
        label="Win chance"
        value={`${(chance * 100).toFixed(2)}%`}
        tone="info"
        hint={`Target ${target.toFixed(2)}x`}
      />
      <StatTile
        label="Profit on win"
        value={`$${formatMoney(profitOnWin)}`}
        tone={profitOnWin > 0 ? 'gold' : 'muted'}
        hint="Bet × (target − 1)"
      />
    </StatsPanel>
  );
}
