import {
  GameTag,
  HistorySummary,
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
import { chickenRoundSnapshot } from '../fair';
import { useChickenStore } from '../store/chickenStore';
import type { ChickenRound } from '../types';
import { getPreset } from '../utils/chicken';

const toneFor = (r: ChickenRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

const COLUMNS: HistoryColumn<ChickenRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="tabular-nums text-xs text-(--g-muted)">
        {formatTime(r.timestamp)}
      </span>
    ),
  },
  {
    key: 'difficulty',
    header: 'Difficulty',
    render: (r) => (
      <span className="font-semibold text-xs text-(--g-fg)/90 capitalize">
        {getPreset(r.difficulty).label}
      </span>
    ),
  },
  {
    key: 'lanes',
    header: 'Progress',
    render: (r) => (
      <span className="tabular-nums text-xs">
        {r.lanesCleared} / {r.totalLanes} lanes
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r) => (
      <span className="tabular-nums font-medium text-xs">
        ${formatMoney(r.bet)}
      </span>
    ),
  },
  {
    key: 'multiplier',
    header: 'Multiplier',
    render: (r) => (
      <GameTag variant="result-text" tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r) => (
      <span
        className={`tabular-nums font-bold text-xs ${
          r.outcome === 'win' ? 'text-(--g-success)' : 'text-(--g-muted)'
        }`}
      >
        {r.outcome === 'win' ? `+$${formatMoney(r.payout)}` : '$0.00'}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    align: 'right',
    render: (r) => {
      const net = r.payout - r.bet;
      if (net > 0) {
        return (
          <span className="tabular-nums font-bold text-xs text-emerald-400">
            +${formatMoney(net)}
          </span>
        );
      }
      if (net < 0) {
        return (
          <span className="tabular-nums font-bold text-xs text-rose-400">
            −${formatMoney(Math.abs(net))}
          </span>
        );
      }
      return <span className="tabular-nums font-bold text-xs text-white/40">$0.00</span>;
    },
  },
  fairVerifyColumn<ChickenRound>(chickenRoundSnapshot),
];

export function ChickenHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useChickenStore((s) => s.demoHistory);
  const history = useChickenStore((s) => s.history);
  const serverRounds = useChickenStore((s) => s.historyCount);
  const serverWins = useChickenStore((s) => s.historyWinCount);
  const serverBest = useChickenStore((s) => Number(s.historyBestScore));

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

export function ChickenHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useChickenStore((s) => s.demoHistory);
  const fetchHistoryPage = useChickenStore((s) => s.fetchHistoryPage);
  const latestRoundId = useChickenStore((s) => s.history[0]?.id);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo rounds yet — start crossing to see your bets!"
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No rounds yet — start crossing to see your bets!"
    />
  );
}
