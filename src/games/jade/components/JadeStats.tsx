import { StatTile, StatsPanel, formatMultiplier } from '../../core';
import { useJadeStore } from '../store/jadeStore';
import { JADE_RTP } from '../utils/jade';

export function JadeStats() {
  const status = useJadeStore((s) => s.status);

  return (
    <StatsPanel live={status !== 'idle'} columns={2}>
      <StatTile
        label="Max payout (Lv. 1)"
        value={formatMultiplier(12)}
        tone="gold"
        hint="Emerald Jade"
      />
      <StatTile
        label="Stone (0x) chance"
        value="44.00%"
        tone="danger"
        hint="Blank rough rock"
      />
      <StatTile
        label="Gem chance"
        value="56.00%"
        tone="info"
        hint="Garnet, Amethyst, Topaz, Jade"
      />
      <StatTile
        label="RTP"
        value={`${+(JADE_RTP * 100).toFixed(2)}%`}
        tone="success"
        hint="Return to player"
      />
    </StatsPanel>
  );
}
