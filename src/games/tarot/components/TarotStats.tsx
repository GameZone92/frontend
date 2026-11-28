import { StatTile, StatsPanel } from '../../core';
import { useTarotStore } from '../store/tarotStore';
import { getDifficultyMaxWin } from '../utils/tarot';

export function TarotStats() {
  const status = useTarotStore((s) => s.status);
  const difficulty = useTarotStore((s) => s.difficulty);
  const totalMultiplier = useTarotStore((s) => s.totalMultiplier);
  const maxWin = getDifficultyMaxWin(difficulty);
  const isPlaying = status !== 'idle' && status !== 'settled';

  return (
    <StatsPanel live={isPlaying} columns={3}>
      <StatTile
        label="Difficulty & Volatility"
        value={difficulty.toUpperCase()}
        hint={`Max Payout Cap: ${maxWin}x`}
        tone="info"
      />
      <StatTile
        label="Latest Multiplier"
        value={totalMultiplier > 0 ? `${totalMultiplier.toFixed(2)}x` : '0.00x'}
        hint="Left × Middle × Right"
        tone="success"
      />
      <StatTile
        label="Return to Player"
        value="98.00% RTP"
        hint="Provably Fair Stake Original"
      />
    </StatsPanel>
  );
}

