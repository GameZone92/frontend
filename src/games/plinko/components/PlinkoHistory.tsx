import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useDemoEnabled,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { plinkoRoundSnapshot } from '../fair';
import { usePlinkoStore } from '../store/plinkoStore';
import type { PlinkoRound } from '../types';
import { multiplierTone, riskLabel } from '../utils/plinko';

const chipTone = (r: PlinkoRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const describe = (r: PlinkoRound) =>
  `${riskLabel(r.risk)} · ${r.rows} rows · Slot ${r.slotIndex + 1} · Bet $${formatMoney(r.bet)} → $${formatMoney(r.payout)}`;

const COLUMNS: HistoryColumn<PlinkoRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <GameTag variant="result-text" tone={chipTone(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'risk', header: 'Risk', hideOnMobile: true, render: (r) => riskLabel(r.risk) },
  { key: 'rows', header: 'Rows', hideOnMobile: true, render: (r) => r.rows },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r) => (
      <span className={r.payout > 0 ? 'font-semibold text-(--g-fg)' : 'text-(--g-muted)'}>
        ${formatMoney(r.payout)}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.bet;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-info)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(plinkoRoundSnapshot),
];

/** Latest drops, top-right of the stage. */
export function PlinkoRecent() {
  const isDemo = useDemoEnabled();
  const demoHistory = usePlinkoStore((s) => s.demoHistory);
  const realHistory = usePlinkoStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: chipTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function PlinkoHistorySummary() {
  const isDemo = useDemoEnabled();
  const demoHistory = usePlinkoStore((s) => s.demoHistory);
  const realHistory = usePlinkoStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: local rounds in demo mode, server-paginated when logged in. */
export function PlinkoHistory() {
  const isDemo = useDemoEnabled();
  const demoHistory = usePlinkoStore((s) => s.demoHistory);
  const realHistory = usePlinkoStore((s) => s.history);
  const fetchHistoryPage = usePlinkoStore((s) => s.fetchHistoryPage);

  if (isDemo) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={8}
        emptyText="No drops yet — release your first ball to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={realHistory[0]?.id}
      emptyText="No drops yet — release your first ball to start."
    />
  );
}
