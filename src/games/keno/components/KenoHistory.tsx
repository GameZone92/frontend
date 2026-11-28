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
import { kenoRoundSnapshot } from '../fair';
import { useKenoStore } from '../store/kenoStore';
import type { KenoRound } from '../types';
import { multiplierTone } from '../utils/keno';

const riskLabel = (r: string) => r.charAt(0).toUpperCase() + r.slice(1);

const toneFor = (r: KenoRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const describe = (r: KenoRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${r.hits}/${r.picks.length} hits · ${riskLabel(r.risk)} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · ${r.hits}/${r.picks.length} hits · ${riskLabel(r.risk)} — no payout`;

const COLUMNS: HistoryColumn<KenoRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'hits',
    header: 'Hits',
    render: (r) => (
      <GameTag variant="result-text" tone={toneFor(r)}>
        {r.hits}/{r.picks.length}
      </GameTag>
    ),
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => {
      return (
        <span className={r.multiplier > 1 ? "font-bold text-(--g-success)" : "text-(--g-muted)"}>
          {formatMultiplier(r.multiplier)}
        </span>
      );
    },
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'payout', header: 'Payout', render: (r) => `$${formatMoney(r.payout)}` },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.bet;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-muted)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(kenoRoundSnapshot),
];

/** Latest draws, top-right of the stage. */
export function KenoRecent() {
  const isDemo = useIsDemoSession();
  const history = useKenoStore((s) => s.history);
  const demoHistory = useKenoStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneFor(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function KenoHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useKenoStore((s) => s.history);
  const demoHistory = useKenoStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger from the local store, hydrated from the server when signed in. */
export function KenoHistory() {
  const isDemo = useIsDemoSession();
  const hasUser = useHasUser();
  const history = useKenoStore((s) => s.history);
  const demoHistory = useKenoStore((s) => s.demoHistory);
  const fetchHistoryPage = useKenoStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={isDemo ? "No demo draws yet — place your first bet to start." : "No draws yet — place your first bet to start."}
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText="No draws yet — place your first bet to start."
    />
  );
}
