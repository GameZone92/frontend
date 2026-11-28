import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useHasUser,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { jadeRoundSnapshot } from '../fair';
import { useJadeStore } from '../store/jadeStore';
import type { JadeRound } from '../types';
import { GRADE_LABEL } from '../utils/jade';

const toneOf = (r: JadeRound): GameTagTone =>
  r.multiplier > 0 ? (r.multiplier >= 10 ? 'gold' : 'win') : 'loss';

const describe = (r: JadeRound) => {
  const gemLabel = GRADE_LABEL[r.gem] || r.gem;
  return r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · Revealed ${gemLabel} → payout $${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · Stone (0x)`;
};

const COLUMNS: HistoryColumn<JadeRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'multiplier',
    header: 'Multiplier',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'gem',
    hideOnMobile: true,
    header: 'Gem',
    render: (r) => (
      <span className="capitalize">{GRADE_LABEL[r.gem] || r.gem}</span>
    ),
  },
  {
    key: 'batch',
    header: 'Batch',
    hideOnMobile: true,
    render: (r) => <span className="font-mono">{r.batchCount || 1}</span>,
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">
          +${formatMoney(r.payout)}
        </span>
      ) : (
        <span className="font-bold text-(--g-danger)">
          −${formatMoney(r.bet)}
        </span>
      ),
  },
  fairVerifyColumn(jadeRoundSnapshot),
];

export function JadeHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useJadeStore((s) => s.history);
  const demoHistory = useJadeStore((s) => s.demoHistory);
  const fetchHistoryPage = useJadeStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={
          isDemo
            ? 'No demo stones cut yet — press Cut Stone to start.'
            : 'No stones cut yet — press Cut Stone to start.'
        }
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText="No stones cut yet — press Cut Stone to start."
    />
  );
}

export function JadeHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useJadeStore((s) => s.history);
  const demoHistory = useJadeStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  const wins = activeHistory.filter((r) => r.outcome === 'win');
  const best = activeHistory.reduce(
    (max, r) => Math.max(max, r.multiplier || 0),
    0
  );
  return (
    <HistorySummary
      rounds={activeHistory.length}
      wins={wins.length}
      best={best}
    />
  );
}

export function JadeRecent() {
  const isDemo = useIsDemoSession();
  const history = useJadeStore((s) => s.history);
  const demoHistory = useJadeStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneOf(r),
        title: describe(r),
      }))}
    />
  );
}
