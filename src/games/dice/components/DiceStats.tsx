import { StatTile, StatsPanel } from '../../core';
import { useDiceStore } from '../store/diceStore';
import { computeMultiplier, winChance } from '../utils/dice';

export function DiceStats() {
  const target = useDiceStore((s) => s.target);
  const mode = useDiceStore((s) => s.mode);
  const status = useDiceStore((s) => s.status);

  const multiplier = computeMultiplier(target, mode);
  const chance = winChance(target, mode);

  return (
    <StatsPanel live={status === 'rolling'} columns={2}>
      <StatTile
        label="Multiplier"
        value={`${multiplier.toFixed(2)}x`}
        tone="success"
        hint="House edge 4%"
      />
      <StatTile
        label="Win chance"
        value={`${(chance * 100).toFixed(2)}%`}
        tone="info"
        hint={mode === 'under' ? 'Roll under target' : 'Roll over target'}
      />
    </StatsPanel>
  );
}
