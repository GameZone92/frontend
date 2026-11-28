import { StatTile, StatsPanel } from '../../core';
import { useDrillStore } from '../store/drillStore';
import { DRILLS_CONFIG, winChance } from '../utils/drill';

export function DrillStats() {
  const chosenDrill = useDrillStore((s) => s.chosenDrill);
  const target = useDrillStore((s) => s.target);
  const status = useDrillStore((s) => s.status);
  const isDrilling = status === 'drilling';
  const cfg = DRILLS_CONFIG[chosenDrill];
  const chance = winChance(target);

  return (
    <StatsPanel live={isDrilling} columns={3}>
      <StatTile
        label="Active Drill Machine"
        value={cfg.name}
        hint={`${cfg.symbol} Industrial Bore Rig`}
        tone="info"
      />
      <StatTile
        label="Target Multiplier"
        value={`${target.toFixed(2)}x`}
        hint={`Win Chance: ${chance.toFixed(2)}%`}
        tone="success"
      />
      <StatTile
        label="RTP & Payout Ceiling"
        value="98.00% RTP"
        hint="Max Win 2,000,000x"
      />
    </StatsPanel>
  );
}
