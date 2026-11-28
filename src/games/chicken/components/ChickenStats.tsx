import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useChickenStore } from '../store/chickenStore';
import { getPreset } from '../utils/chicken';

export function ChickenStats() {
  const status = useChickenStore((s) => s.status);
  const difficulty = useChickenStore((s) => s.difficulty);
  const currentLane = useChickenStore((s) => s.currentLane);
  const totalLanes = useChickenStore((s) => s.totalLanes);
  const currentMultiplier = useChickenStore((s) => s.currentMultiplier);
  const nextMultiplier = useChickenStore((s) => s.nextMultiplier);
  const bet = useChickenStore((s) => s.bet);
  const currentPayout = useChickenStore((s) => s.currentPayout);

  const isPlaying = status === 'playing';
  const preset = getPreset(difficulty);

  const cleared = Math.max(0, currentLane + 1);
  const nextLaneProb =
    cleared < preset.winChances.length ? preset.winChances[cleared] : 0;

  return (
    <StatsPanel live={isPlaying}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(isPlaying ? currentMultiplier : 1)}
        tone={currentMultiplier > 1 ? 'gold' : 'muted'}
        hint={isPlaying ? 'Current multiplier' : 'Starting multiplier'}
      />
      <StatTile
        label="Cash Out"
        value={`$${formatMoney(isPlaying ? currentPayout : 0)}`}
        tone={currentPayout > bet ? 'success' : 'muted'}
        hint={isPlaying ? `Bet $${formatMoney(bet)}` : 'Bank value'}
      />
      <StatTile
        label="Lanes"
        value={`${cleared}/${totalLanes}`}
        tone={cleared > 0 ? 'accent' : 'muted'}
        hint="Cleared / total"
      />
      <StatTile
        label="Next Lane Chance"
        value={`${nextLaneProb.toFixed(nextLaneProb < 1 ? 3 : 1)}%`}
        tone="info"
        hint={`Next mult ${formatMultiplier(nextMultiplier)}`}
      />
    </StatsPanel>
  );
}
