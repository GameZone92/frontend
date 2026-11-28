import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useDragonTowerStore } from '../store/dragonTowerStore';
import { TOTAL_ROWS, multiplierForRows, safeChance } from '../utils/dragonTower';

export function DragonTowerStats() {
  const status = useDragonTowerStore((s) => s.status);
  const difficulty = useDragonTowerStore((s) => s.difficulty);
  const roundDifficulty = useDragonTowerStore((s) => s.roundDifficulty);
  const currentRow = useDragonTowerStore((s) => s.currentRow);
  const bet = useDragonTowerStore((s) => s.bet);

  const isPlaying = status === 'playing';
  const diff = isPlaying ? roundDifficulty : difficulty;

  const currentMult = multiplierForRows(diff, currentRow);
  const cashOutValue = isPlaying ? bet * currentMult : 0;
  const nextSafeChancePct = safeChance(diff) * 100;
  const nextMult = multiplierForRows(diff, Math.min(currentRow + 1, TOTAL_ROWS));

  return (
    <StatsPanel live={isPlaying}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(currentMult)}
        tone={currentMult > 1 ? 'danger' : 'muted'}
        hint={isPlaying ? 'Compounded' : 'Running mult'}
      />
      <StatTile
        label="Cash out"
        value={`$${formatMoney(cashOutValue)}`}
        tone={cashOutValue > bet ? 'gold' : 'muted'}
        hint={isPlaying ? `Bet $${formatMoney(bet)}` : 'Bank value'}
      />
      <StatTile
        label="Row"
        value={`${currentRow}/${TOTAL_ROWS}`}
        tone={currentRow > 0 ? 'success' : 'muted'}
        hint="Cleared / total"
      />
      <StatTile
        label="Next safe"
        value={`${nextSafeChancePct.toFixed(0)}%`}
        tone="info"
        hint={`Next mult ${formatMultiplier(nextMult)}`}
      />
    </StatsPanel>
  );
}
