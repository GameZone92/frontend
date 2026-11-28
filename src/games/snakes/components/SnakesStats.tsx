import { StatTile, StatsPanel } from '../../core';
import { useSnakesStore } from '../store/snakesStore';
import { getDifficultyConfig, SNAKES_HOUSE_EDGE } from '../utils/snakes';

export function SnakesStats() {
  const difficulty = useSnakesStore((s) => s.difficulty);
  const status = useSnakesStore((s) => s.status);
  const accumulatedMultiplier = useSnakesStore((s) => s.accumulatedMultiplier);
  const currentRollNumber = useSnakesStore((s) => s.currentRollNumber);

  const config = getDifficultyConfig(difficulty);
  const isPlaying = status === 'playing' || status === 'rolling' || status === 'stepping';

  const rtpText = `${((1 - SNAKES_HOUSE_EDGE) * 100).toFixed(2)}%`;
  const edgeText = `${(SNAKES_HOUSE_EDGE * 100).toFixed(2)}%`;

  return (
    <StatsPanel live={isPlaying} columns={3}>
      <StatTile
        label="Difficulty"
        value={config.label}
        hint={`${config.snakeCount} Snakes / 12 Tiles`}
        tone="info"
      />
      <StatTile
        label="Current Multiplier"
        value={`${(accumulatedMultiplier || 1).toFixed(2)}x`}
        hint={isPlaying ? `Roll ${currentRollNumber} of 5` : 'Base starting step'}
        tone="success"
      />
      <StatTile
        label="RTP & House Edge"
        value={rtpText}
        hint={`${edgeText} House Edge`}
      />
    </StatsPanel>
  );
}
