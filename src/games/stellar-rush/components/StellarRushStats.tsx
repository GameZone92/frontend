import { StatTile, StatsPanel } from '../../core';
import { useStellarRushStore } from '../store/stellarRushStore';
import { DIFFICULTY_CONFIGS } from '../utils/stellarRush';

export function StellarRushStats() {
  const status = useStellarRushStore((s) => s.status);
  const difficulty = useStellarRushStore((s) => s.difficulty);
  const currentMultiplier = useStellarRushStore((s) => s.currentMultiplier);
  const currentStep = useStellarRushStore((s) => s.currentStep);
  const config = DIFFICULTY_CONFIGS[difficulty];
  const isPlaying =
    status === 'launching' || status === 'orbiting' || status === 'travelling';

  return (
    <StatsPanel live={isPlaying} columns={3}>
      <StatTile
        label="Space Route & Risk"
        value={config.name.toUpperCase()}
        hint={config.tag}
        tone="info"
      />
      <StatTile
        label="Current Planetary Position"
        value={currentStep > 0 ? `Planet ${currentStep}` : 'Spaceport Base'}
        hint={`Current Multiplier: ${currentMultiplier.toFixed(2)}x`}
        tone="success"
      />
      <StatTile
        label="Return to Player"
        value="97.00% RTP"
        hint="Provably Fair Space Original"
      />
    </StatsPanel>
  );
}

