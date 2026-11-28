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
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { snakesRoundSnapshot } from '../fair';
import { useSnakesStore } from '../store/snakesStore';
import type { SnakesRound } from '../types';
import { DIFFICULTY_CONFIGS } from '../utils/snakes';

const PAGE_SIZE = 10;

const toneFor = (r: SnakesRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

const COLUMNS: HistoryColumn<SnakesRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: SnakesRound) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'difficulty',
    header: 'Difficulty',
    render: (r: SnakesRound) => {
      const config = DIFFICULTY_CONFIGS[r.difficulty];
      return (
        <span
          className="font-semibold text-xs capitalize"
          style={{ color: config?.color ?? '#10b981' }}
        >
          {r.difficulty}
        </span>
      );
    },
  },
  {
    key: 'rolls',
    header: 'Rolls',
    render: (r: SnakesRound) => (
      <span className="font-mono text-xs text-white/70">
        {r.rollsCount}/{r.totalRolls}
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: SnakesRound) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'result',
    header: 'Multiplier',
    align: 'right',
    render: (r: SnakesRound) => (
      <GameTag tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: SnakesRound) => (
      <span
        className={`font-mono text-xs font-bold tabular-nums ${
          r.payout > 0 ? 'text-(--g-success)' : 'text-(--g-muted)'
        }`}
      >
        ${formatMoney(r.payout)}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    align: 'right',
    render: (r: SnakesRound) => {
      const net = r.payout - r.bet;
      if (net > 0) {
        return (
          <span className="font-mono text-xs font-bold tabular-nums text-(--g-success)">
            +${formatMoney(net)}
          </span>
        );
      }
      if (net < 0) {
        return (
          <span className="font-mono text-xs font-bold tabular-nums text-(--g-danger)">
            −${formatMoney(Math.abs(net))}
          </span>
        );
      }
      return (
        <span className="font-mono text-xs font-medium tabular-nums text-(--g-muted)">
          $0.00
        </span>
      );
    },
  },
  fairVerifyColumn(snakesRoundSnapshot),
];

export function SnakesHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useSnakesStore((s) => s.demoHistory);
  const latestRoundId = useSnakesStore((s) => s.lastResult ? (s.history[0]?.id ?? 'latest') : (s.history[0]?.id ?? 'idle'));
  const fetchHistoryPage = useSnakesStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        rows={demoHistory}
        columns={COLUMNS}
        getKey={(r) => r.id}
        pageSize={PAGE_SIZE}
        emptyText="No demo rounds yet — roll the dice to start."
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

export function SnakesRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useSnakesStore((s) => s.demoHistory);
  const history = useSnakesStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;

  const items: RecentResult[] = activeHistory.slice(0, 10).map((r) => ({
    id: r.id,
    label: r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x',
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

export function SnakesHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useSnakesStore((s) => s.demoHistory);
  const history = useSnakesStore((s) => s.history);
  const serverRounds = useSnakesStore((s) => s.historyCount);
  const serverWins = useSnakesStore((s) => s.historyWinCount);
  const serverBest = useSnakesStore((s) => Number(s.historyBestScore));

  if (isDemo) {
    const rounds = demoHistory.length;
    const wins = demoHistory.filter((r) => r.outcome === 'win').length;
    const best = demoHistory.reduce((m, r) => Math.max(m, r.multiplier), 0);
    return <HistorySummary rounds={rounds} wins={wins} best={best} />;
  }

  return (
    <HistorySummary
      rounds={serverRounds || history.length}
      wins={serverWins || history.filter((r) => r.outcome === 'win').length}
      best={serverBest || history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}
