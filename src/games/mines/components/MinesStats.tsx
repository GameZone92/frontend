import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useMinesStore } from '../store/minesStore';
import { GRID_SIZE, computeMultiplier } from '../utils/mines';

export function MinesStats() {
  const status = useMinesStore((s) => s.status);
  const bet = useMinesStore((s) => s.bet);
  const betInput = useMinesStore((s) => s.betInput);
  const mineCount = useMinesStore((s) => s.mineCount);
  const revealed = useMinesStore((s) => s.revealed);
  const currentMultiplier = useMinesStore((s) => s.currentMultiplier);
  const nextMultiplier = useMinesStore((s) => s.nextMultiplier);
  const currentPayout = useMinesStore((s) => s.currentPayout);

  const isPlaying = status === 'playing';
  const wager = isPlaying ? bet : betInput;
  const picks = revealed.length;
  const safeRemaining = GRID_SIZE - mineCount - picks;
  const previewNextMultiplier = computeMultiplier(1, mineCount);
  const displayNextMultiplier = isPlaying ? nextMultiplier : previewNextMultiplier;
  const profit = isPlaying && wager > 0 ? Math.max(0, currentPayout - wager) : 0;

  return (
    <StatsPanel live={isPlaying} columns={2}>
      <StatTile
        label="Next pick"
        value={safeRemaining > 0 ? formatMultiplier(displayNextMultiplier) : '—'}
        tone="info"
        hint={
          safeRemaining > 0 ? (isPlaying ? 'If safe' : 'Preview before start') : 'No tiles left'
        }
      />
      <StatTile
        label="Profit"
        value={`$${formatMoney(profit)}`}
        tone={profit > 0 ? 'gold' : 'muted'}
        hint={isPlaying ? `Cashout at ${formatMultiplier(currentMultiplier)}` : 'Start a round'}
      />
    </StatsPanel>
  );
}
