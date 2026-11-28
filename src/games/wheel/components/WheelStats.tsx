import { StatTile, StatsPanel } from '../../core';
import { useWheelStore } from '../store/wheelStore';
import { maxMultiplier, winChance } from '../utils/wheel';

const fmtMult = (m: number) =>
  m < 10 ? `${m.toFixed(m % 1 === 0 ? 0 : 1)}x` : `${Math.round(m)}x`;

export function WheelStats() {
  const segments = useWheelStore((s) => s.segments);
  const risk = useWheelStore((s) => s.risk);
  const status = useWheelStore((s) => s.status);

  const max = maxMultiplier(risk, segments);
  const chance = winChance(risk, segments);

  return (
    <StatsPanel live={status === 'spinning'} columns={2}>
      <StatTile
        label="Max payout"
        value={fmtMult(max)}
        tone="gold"
        hint={risk === 'high' ? 'Top slice' : 'Best slice'}
      />
      <StatTile
        label="Win chance"
        value={`${(chance * 100).toFixed(0)}%`}
        tone={chance > 0.5 ? 'success' : chance > 0.2 ? 'info' : 'pink'}
        hint="Multiplier ≥ 1x"
      />
    </StatsPanel>
  );
}
