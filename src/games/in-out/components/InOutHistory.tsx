import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { inOutRoundSnapshot } from '../fair';
import { useInOutStore } from '../store/inOutStore';
import { IN_OUT_MULTIPLIERS } from '../utils/inOut';
import type { InOutHistoryEntry } from '../types';

const toneOf = (r: InOutHistoryEntry): GameTagTone => {
  if (r.status === 'lost') return 'loss';
  return 'win';
};

const COLUMNS: HistoryColumn<InOutHistoryEntry>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="text-(--g-muted)">
        {formatTime(r.timestamp)}
      </span>
    ),
  },
  {
    key: 'rolled',
    header: 'Outcome',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.rolledMultiplier)}
      </GameTag>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    render: (r) => `$${formatMoney(r.betAmount)}`,
  },
  {
    key: 'target',
    header: 'Target',
    render: (r) => (
      <span className="font-medium text-slate-300">
        {r.target || `≥ ${r.winner.toUpperCase()} (${IN_OUT_MULTIPLIERS[r.winner]}x)`}
      </span>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.status === 'won' ? (
        <span className="font-bold text-(--g-success)">
          +${formatMoney(r.payout)}
        </span>
      ) : (
        <span className="font-bold text-(--g-danger)">
          −${formatMoney(r.betAmount)}
        </span>
      ),
  },
  fairVerifyColumn(inOutRoundSnapshot),
];

export function InOutRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useInOutStore((s) => s.demoHistory);
  const history = useInOutStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  const recentWinners = useInOutStore((s) => s.recentWinners);

  const items =
    activeHistory.length > 0
      ? activeHistory.map((r) => ({
          id: r.id,
          label: formatMultiplier(r.rolledMultiplier),
          tone: toneOf(r),
          title:
            r.status === 'won'
              ? `Won $${formatMoney(r.payout)} (${formatMultiplier(r.multiplier)}) · ${r.winner.toUpperCase()} Landed`
              : `Lost $${formatMoney(r.betAmount)} · ${r.winner.toUpperCase()} Landed (${formatMultiplier(r.rolledMultiplier)})`,
        }))
      : recentWinners.map((r) => {
          const mult = r.multiplier ?? IN_OUT_MULTIPLIERS[r.winner];
          const isWin = r.isWin ?? true;
          return {
            id: r.id,
            label: formatMultiplier(mult),
            tone: (isWin ? 'win' : 'loss') as GameTagTone,
            title: `${r.winner.toUpperCase()} Landed in ${r.cardCount} cards (${formatMultiplier(mult)})`,
          };
        });

  return <RecentResults items={items} max={6} />;
}

export function InOutHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useInOutStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.status === 'won').length}
      best={history.reduce((m, r) => Math.max(m, r.rolledMultiplier), 0)}
    />
  );
}

export function InOutHistory() {
  const isDemo = useIsDemoSession();
  const demoHistory = useInOutStore((s) => s.demoHistory);
  const history = useInOutStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={activeHistory}
      pageSize={10}
      emptyText="No rounds played yet."
    />
  );
}
