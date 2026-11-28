import { StatTile, StatsPanel, formatMultiplier } from '../../core';
import { useDartsStore } from '../store/dartsStore';
import { maxMultiplier, profitChance } from '../utils/darts';

export function DartsStats() {
  const risk = useDartsStore((s) => s.risk);
  const status = useDartsStore((s) => s.status);
  const chance = profitChance(risk);

  return (
    <StatsPanel live={status === 'throwing'} columns={2}>
      <StatTile label="Max payout" value={formatMultiplier(maxMultiplier(risk))} tone="gold" hint="Bullseye" />
      <StatTile
        label="Profit chance"
        value={`${+(chance * 100).toFixed(1)}%`}
        tone={chance > 0.3 ? 'success' : chance > 0.2 ? 'info' : 'pink'}
        hint="Multiplier above 1x"
      />
    </StatsPanel>
  );
}
