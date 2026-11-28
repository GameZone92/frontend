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
import { baccaratRoundSnapshot } from '../fair';
import { useBaccaratStore } from '../store/baccaratStore';
import type { BaccaratOutcome, BaccaratRound } from '../types';
import { outcomeLabel } from '../utils/baccarat';

function roundMultiplier(r: BaccaratRound): number {
  if (r.totalStake <= 0) return 0;
  return Math.round((r.payout / r.totalStake) * 100) / 100;
}

/** Net result tone: profit wins, stake back is neutral, anything less loses. */
const roundTone = (r: BaccaratRound): GameTagTone =>
  r.payout > r.totalStake ? 'win' : r.payout === r.totalStake ? 'neutral' : 'loss';

const OUTCOME_TONE: Record<BaccaratOutcome, GameTagTone> = {
  player: 'info',
  // Accent is the baccarat red (see theme.ts).
  banker: 'accent',
  tie: 'gold',
};

const describe = (r: BaccaratRound) =>
  `${outcomeLabel(r.outcome)} · Player ${r.playerTotal} vs Banker ${r.bankerTotal} · Stake $${formatMoney(r.totalStake)} → $${formatMoney(r.payout)}`;

const COLUMNS: HistoryColumn<BaccaratRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'outcome',
    header: 'Outcome',
    render: (r) => (
      <GameTag variant="result-text" tone={OUTCOME_TONE[r.outcome]}>
        {outcomeLabel(r.outcome)}
      </GameTag>
    ),
  },
  {
    key: 'totals',
    header: 'P / B',
    render: (r) => `${r.playerTotal} / ${r.bankerTotal}`,
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <span className={r.payout > r.totalStake ? "font-bold text-(--g-success)" : "text-(--g-muted)"}>
        {formatMultiplier(roundMultiplier(r))}
      </span>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.totalStake)}` },
  { 
    key: 'payout', 
    header: 'Payout', 
    render: (r) => `$${formatMoney(r.payout)}` 
  },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.totalStake;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-muted)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(baccaratRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function BaccaratRecent() {
  const isDemo = useIsDemoSession();
  const history = useBaccaratStore((s) => s.history);
  const demoHistory = useBaccaratStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(roundMultiplier(r)),
        tone: roundTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function BaccaratHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useBaccaratStore((s) => s.history);
  const demoHistory = useBaccaratStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Round ledger (local session rounds). */
export function BaccaratHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useBaccaratStore((s) => s.history);
  const demoHistory = useBaccaratStore((s) => s.demoHistory);
  const fetchHistoryPage = useBaccaratStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={isDemo ? "No demo rounds yet — place a demo bet to start." : "No rounds yet — place your first bet to start."}
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText="No rounds yet — place your first bet to start."
    />
  );
}
