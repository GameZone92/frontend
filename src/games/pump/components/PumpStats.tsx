import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { usePumpStore } from '../store/pumpStore';
import {
  DIFFICULTY_CONFIGS,
  getMaxPumps,
  getStepSurvivalChance,
} from '../utils/pump';

export function PumpStats() {
  const status = usePumpStore((s) => s.status);
  const difficulty = usePumpStore((s) => s.difficulty);
  const currentStep = usePumpStore((s) => s.currentStep);
  const currentMultiplier = usePumpStore((s) => s.currentMultiplier);
  const nextMultiplier = usePumpStore((s) => s.nextMultiplier);
  const bet = usePumpStore((s) => s.bet);

  const isPlaying = status === 'active' || status === 'pumping';
  const maxPumps = getMaxPumps(difficulty);
  const cashOutValue = isPlaying ? bet * currentMultiplier : 0;
  const nextSurvivalPct = Math.round(getStepSurvivalChance(difficulty, currentStep + 1) * 1000) / 10;
  const currentConfig = DIFFICULTY_CONFIGS[difficulty];

  return (
    <StatsPanel live={isPlaying}>
      <StatTile
        label="Multiplier"
        value={formatMultiplier(currentMultiplier)}
        tone={currentMultiplier > 1 ? 'gold' : 'muted'}
        hint={isPlaying ? 'Current multiplier' : '1.00x base'}
      />
      <StatTile
        label="Cash out"
        value={`$${formatMoney(cashOutValue)}`}
        tone={cashOutValue > bet ? 'success' : 'muted'}
        hint={isPlaying ? `Bet $${formatMoney(bet)}` : 'Bank value'}
      />
      <StatTile
        label="Pump Progress"
        value={`${currentStep}/${maxPumps}`}
        tone={currentStep > 0 ? 'info' : 'muted'}
        hint={`Max: ${formatMultiplier(currentConfig.maxMultiplier)}`}
      />
      <StatTile
        label="Next Pump Chance"
        value={`${nextSurvivalPct}%`}
        tone={nextSurvivalPct > 80 ? 'success' : nextSurvivalPct > 50 ? 'info' : 'danger'}
        hint={`Next: ${formatMultiplier(nextMultiplier)}`}
      />
    </StatsPanel>
  );
}
