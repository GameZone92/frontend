import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatDateTime,
  formatMoney,
  formatMultiplier,
  useHasUser,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { minesRoundSnapshot } from '../fair';
import { useMinesStore } from '../store/minesStore';
import type { MinesRound } from '../types';
import { multiplierTone } from '../utils/mines';

const PAGE_SIZE = 10;

const toneFor = (r: MinesRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const describe = (r: MinesRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${r.mineCount} mines · ${r.picks} pick${r.picks === 1 ? '' : 's'} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · ${r.mineCount} mines · busted on pick #${r.picks + 1}`;

const COLUMNS: HistoryColumn<MinesRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="text-(--g-muted)">
        {formatDateTime(new Date(r.timestamp).toISOString())}
      </span>
    ),
  },
  {
    key: 'result',
    header: 'Result',
    render: (r) => (
      <GameTag variant="result-text" tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'mines', header: 'Mines', render: (r) => r.mineCount },
  { key: 'picks', header: 'Picks', hideOnMobile: true, render: (r) => r.picks },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet)}</span>
      ),
  },
  fairVerifyColumn(minesRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function MinesRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useMinesStore((s) => s.demoHistory);
  const history = useMinesStore((s) => s.history);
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

/** Win rate and best multiplier (server totals in live mode, session stats in demo mode). */
export function MinesHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useMinesStore((s) => s.demoHistory);
  const history = useMinesStore((s) => s.history);
  const serverRounds = useMinesStore((s) => s.historyCount);
  const serverWins = useMinesStore((s) => s.historyWinCount);
  const serverBest = useMinesStore((s) => Number(s.historyBestScore));

  if (isDemo) {
    return (
      <HistorySummary
        rounds={demoHistory.length}
        wins={demoHistory.filter((r) => r.outcome === 'win').length}
        best={demoHistory.reduce((m, r) => Math.max(m, r.multiplier), 0)}
      />
    );
  }

  return (
    <HistorySummary
      rounds={serverRounds || history.length}
      wins={serverWins || history.filter((r) => r.outcome === 'win').length}
      best={serverBest || history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local 50-round store in demo mode. */
export function MinesHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useMinesStore((s) => s.lastResult?.roundId ?? s.history[0]?.id);
  const demoHistory = useMinesStore((s) => s.demoHistory);
  const fetchHistoryPage = useMinesStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={PAGE_SIZE}
        emptyText="No demo rounds yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No rounds yet — place your first bet to start."
    />
  );
}
