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
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { molesRoundSnapshot } from '../fair';
import { useMolesStore } from '../store/molesStore';
import type { MolesRound } from '../types';

const toneFor = (r: MolesRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

const COLUMNS: HistoryColumn<MolesRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (round) => (
      <span className="text-(--g-muted)">
        {formatDateTime(new Date(round.timestamp).toISOString())}
      </span>
    ),
  },
  {
    key: 'multiplier',
    header: 'Multiplier',
    render: (round) => (
      <GameTag variant="result-text" tone={round.outcome === 'win' ? 'win' : 'loss'}>
        {round.outcome === 'win' ? formatMultiplier(round.multiplier) : 'Miss'}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (round) => `$${formatMoney(round.bet)}` },
  { key: 'moles', header: 'Moles', render: (round) => round.moleCount },
  {
    key: 'streak',
    header: 'Hits',
    render: (round) => (
      <span className="font-semibold text-(--g-fg)">
        {round.streak ?? (round.outcome === 'win' ? 1 : 0)}
      </span>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (round) => (
      <span className={round.payout > 0 ? 'font-semibold text-(--g-fg)' : 'text-(--g-muted)'}>
        ${formatMoney(round.payout)}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    render: (round) => {
      const net = (round.outcome === 'win' ? round.payout : 0) - round.bet;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-info)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn<MolesRound>(molesRoundSnapshot),
];

export function MolesHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useMolesStore((state) => state.demoHistory);
  const fetchHistoryPage = useMolesStore((state) => state.fetchHistoryPage);
  const latestRoundId = useMolesStore((state) => state.history[0]?.id);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(round) => round.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo rounds yet — place a bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(round) => round.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No rounds yet — place a bet to start."
    />
  );
}

export function MolesHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useMolesStore((state) => state.demoHistory);
  const history = useMolesStore((state) => state.history);
  const serverRounds = useMolesStore((state) => state.historyCount);
  const serverWins = useMolesStore((state) => state.historyWinCount);
  const serverBest = useMolesStore((state) => Number(state.historyBestScore));

  if (isDemo) {
    return (
      <HistorySummary
        rounds={demoHistory.length}
        wins={demoHistory.filter((round) => round.outcome === 'win').length}
        best={demoHistory.reduce((max, round) => Math.max(max, round.multiplier || 0), 0)}
      />
    );
  }

  return (
    <HistorySummary
      rounds={serverRounds || history.length}
      wins={serverWins || history.filter((round) => round.outcome === 'win').length}
      best={serverBest || history.reduce((max, round) => Math.max(max, round.multiplier || 0), 0)}
    />
  );
}

export function MolesRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useMolesStore((s) => s.demoHistory);
  const history = useMolesStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;

  const items: RecentResult[] = activeHistory.slice(0, 7).map((r) => ({
    id: r.id,
    label: r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x',
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}
