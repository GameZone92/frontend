import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type GameTagTone,
  type HistoryColumn,
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { isDemoSession } from '../../core/platform';
import { tarotRoundSnapshot } from '../fair';
import { useTarotStore } from '../store/tarotStore';
import type { TarotRoundResult } from '../types';

const toneFor = (r: TarotRoundResult): GameTagTone =>
  r.outcome === 'loss' || r.finalMultiplier === 0
    ? 'loss'
    : r.finalMultiplier >= 10
      ? 'gold'
      : 'win';

const COLUMNS: HistoryColumn<TarotRoundResult>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: TarotRoundResult) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'difficulty',
    header: 'Difficulty',
    render: (r: TarotRoundResult) => (
      <span className="font-mono text-xs uppercase px-1.5 py-0.5 rounded bg-white/10 text-amber-300">
        {r.difficulty}
      </span>
    ),
  },
  {
    key: 'cards',
    header: 'Cards',
    render: (r: TarotRoundResult) => (
      <span className="font-serif text-xs text-white/80 line-clamp-1">
        {r.middleCard.name} ({r.leftCard.multiplier}x · {r.rightCard.multiplier}x)
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: TarotRoundResult) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'result',
    header: 'Multiplier',
    align: 'right',
    render: (r: TarotRoundResult) => (
      <GameTag tone={toneFor(r)}>
        {formatMultiplier(r.finalMultiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: TarotRoundResult) => (
      <span
        className={`font-mono text-xs font-bold ${
          r.payout > 0 ? 'text-emerald-400' : 'text-white/40'
        }`}
      >
        {r.payout > 0 ? `+$${formatMoney(r.payout)}` : '$0.00'}
      </span>
    ),
  },
  fairVerifyColumn(tarotRoundSnapshot),
];

function useActiveHistory(): TarotRoundResult[] {
  const isDemo = isDemoSession();
  const history = useTarotStore((s) => s.history);
  const demoHistory = useTarotStore((s) => s.demoHistory);
  return isDemo ? (demoHistory.length > 0 ? demoHistory : history) : history;
}

export function TarotHistory() {
  const rows = useActiveHistory();
  return (
    <RoundHistoryPanel
      rows={rows}
      columns={COLUMNS as any}
      getKey={(r: TarotRoundResult) => r.id}
    />
  );
}

export function TarotHistorySummary() {
  const rows = useActiveHistory();
  const rounds = rows.length;
  const wins = rows.filter((r) => r.outcome === 'win' || r.payout > 0).length;
  const best = Math.max(0, ...rows.map((r) => r.finalMultiplier));

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}

export function TarotRecent() {
  const history = useActiveHistory();
  const items: RecentResult[] = history.slice(0, 6).map((r) => ({
    id: r.id,
    label: formatMultiplier(r.finalMultiplier),
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

