import {
  StatTile,
  StatsPanel,
  formatMoney,
  formatMultiplier,
  type StatTone,
} from '../../core';
import { useDoubleStore } from '../store/doubleStore';
import type { DoubleColor } from '../types';
import { colorLabel } from '../utils/double';

const COLOR_TONE: Record<DoubleColor, StatTone> = {
  red: 'danger',
  green: 'success',
  black: 'muted',
};

export function DoubleStats() {
  const status = useDoubleStore((s) => s.status);
  const pickColor = useDoubleStore((s) => s.pickColor);
  const lockedColor = useDoubleStore((s) => s.lockedColor);
  const lastResult = useDoubleStore((s) => s.lastResult);
  const history = useDoubleStore((s) => s.history);

  const isRolling = status === 'rolling';
  const activeColor = lockedColor ?? pickColor;
  const lastMultiplier = lastResult?.multiplier ?? 0;
  const lastPayout = lastResult ? lastResult.amount : 0;
  const bestMultiplier = history.reduce((m, r) => Math.max(m, r.multiplier), 0);
  const wins = history.filter((r) => r.outcome === 'win').length;

  return (
    <StatsPanel live={isRolling}>
      <StatTile
        label={isRolling ? 'Locked on' : 'Picked'}
        value={colorLabel(activeColor)}
        tone={COLOR_TONE[activeColor]}
        hint={isRolling ? 'No swap mid-spin' : 'Tap a colour to swap'}
      />
      <StatTile
        label="Last mult"
        value={lastResult ? formatMultiplier(lastMultiplier) : '—'}
        tone={lastMultiplier >= 14 ? 'gold' : lastMultiplier > 1 ? 'success' : 'muted'}
        hint={
          lastResult
            ? `Rolled ${colorLabel(lastResult.rolledColor)} ${lastResult.rolledNumber}`
            : 'No spins yet'
        }
      />
      <StatTile
        label="Last payout"
        value={lastResult ? `$${formatMoney(lastPayout)}` : '—'}
        tone={lastResult?.kind === 'win' ? 'success' : 'muted'}
        hint={
          lastResult
            ? lastResult.kind === 'win'
              ? 'Cashed in'
              : 'Missed'
            : 'Place a bet to start'
        }
      />
      <StatTile
        label="Best ever"
        value={bestMultiplier > 0 ? formatMultiplier(bestMultiplier) : '—'}
        tone={bestMultiplier > 0 ? 'accent' : 'muted'}
        hint={
          history.length > 0
            ? `${wins} win${wins === 1 ? '' : 's'} · ${history.length} spin${history.length === 1 ? '' : 's'}`
            : 'No spins yet'
        }
      />
    </StatsPanel>
  );
}
