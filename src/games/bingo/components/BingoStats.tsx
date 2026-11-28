import { StatTile, StatsPanel, formatMoney, formatMultiplier } from '../../core';
import { useBingoStore } from '../store/bingoStore';
import { BINGO_LINE_MULTIPLIERS } from '../utils/bingo';

const TOP_MULT = Math.max(...Object.values(BINGO_LINE_MULTIPLIERS));

export function BingoStats() {
  const status = useBingoStore((s) => s.status);
  const cardCount = useBingoStore((s) => s.cardCount);
  const betPerCard = useBingoStore((s) => s.betPerCard);
  const lastResult = useBingoStore((s) => s.lastResult);
  const history = useBingoStore((s) => s.history);

  const wins = history.filter((r) => r.outcome === 'win').length;
  const winRate = history.length > 0 ? (wins / history.length) * 100 : 0;
  const best = history.reduce((m, r) => Math.max(m, r.multiplier), 0);
  const lines = status === 'settled' && lastResult ? lastResult.totalLinesCount : 0;

  return (
    <StatsPanel live={status === 'drawing'}>
      <StatTile
        label="Cards"
        value={`${cardCount}`}
        tone="info"
        hint={`$${formatMoney(betPerCard)} per card`}
      />
      <StatTile
        label="Lines"
        value={`${lines}`}
        tone={lines > 0 ? 'gold' : 'muted'}
        hint={lastResult ? 'last round' : 'no rounds yet'}
      />
      <StatTile
        label="Win rate"
        value={`${winRate.toFixed(1)}%`}
        tone={wins > 0 ? 'success' : 'muted'}
        hint={`${wins} of ${history.length} rounds`}
      />
      <StatTile
        label="Best hit"
        value={best > 0 ? formatMultiplier(best) : '—'}
        tone={best > 0 ? 'accent' : 'muted'}
        hint={`top line pays ${formatMultiplier(TOP_MULT)}`}
      />
    </StatsPanel>
  );
}
