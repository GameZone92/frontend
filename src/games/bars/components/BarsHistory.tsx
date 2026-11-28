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
import { barsRoundSnapshot } from '../fair';
import { useBarsStore } from '../store/barsStore';
import type { BarsRound } from '../types';
import { DIFFICULTY_CONFIG } from '../utils/bars';

const toneFor = (r: BarsRound): GameTagTone =>
  r.outcome === 'loss' || r.multiplier === 0
    ? 'loss'
    : r.multiplier >= 10
      ? 'gold'
      : 'win';

const describe = (r: BarsRound) =>
  r.outcome === 'win' || r.payout > 0
    ? `Bet $${formatMoney(r.bet)} · ${r.selectedIndices.length} bars → +$${formatMoney(r.payout)} (${formatMultiplier(r.multiplier)})`
    : `Bet $${formatMoney(r.bet)} · ${r.selectedIndices.length} bars → 0.00x (No Win)`;

const COLUMNS: HistoryColumn<BarsRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: BarsRound) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'difficulty',
    header: 'Difficulty',
    render: (r: BarsRound) => {
      const cfg = DIFFICULTY_CONFIG[r.difficulty] ?? DIFFICULTY_CONFIG.medium;
      return (
        <span className="font-semibold text-xs capitalize">
          {cfg.name}
        </span>
      );
    },
  },
  {
    key: 'picks',
    header: 'Picks',
    render: (r: BarsRound) => (
      <span className="font-mono text-xs text-white/80">
        {r.selectedIndices.length} Bars
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: BarsRound) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'result',
    header: 'Multiplier',
    align: 'right',
    render: (r: BarsRound) => (
      <GameTag tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: BarsRound) => (
      <span
        className={`font-mono text-xs font-bold ${r.payout > 0 ? 'text-emerald-400' : 'text-white/40'
          }`}
      >
        {r.payout > 0 ? `+$${formatMoney(r.payout)}` : '$0.00'}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    align: 'right',
    render: (r: BarsRound) => {
      const net = r.payout - r.bet;
      if (net > 0) {
        return (
          <span className="font-mono text-xs font-bold text-emerald-400">
            +${formatMoney(net)}
          </span>
        );
      }
      if (net < 0) {
        return (
          <span className="font-mono text-xs font-bold text-(--g-danger)">
            -${formatMoney(Math.abs(net))}
          </span>
        );
      }
      return (
        <span className="font-mono text-xs font-medium text-white/40">
          $0.00
        </span>
      );
    },
  },
  fairVerifyColumn(barsRoundSnapshot),
];

function useActiveHistory(): BarsRound[] {
  const isDemo = useIsDemoSession();
  const history = useBarsStore((s) => s.history);
  const demoHistory = useBarsStore((s) => s.demoHistory);
  return isDemo ? demoHistory : history;
}

export function BarsHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useBarsStore((s) => s.demoHistory);
  const fetchHistoryPage = useBarsStore((s) => s.fetchHistoryPage);
  const latestRoundId = useBarsStore((s) => (s.lastResult ? s.history[0]?.id : undefined));

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        rows={demoHistory}
        columns={COLUMNS}
        getKey={(r) => r.id}
        emptyText="No demo rounds recorded yet"
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No rounds recorded yet"
    />
  );
}

export function BarsRecent() {
  const history = useActiveHistory();
  const items: RecentResult[] = history.map((r) => ({
    id: r.id,
    label: formatMultiplier(r.multiplier),
    tone: toneFor(r),
    title: describe(r),
  }));

  return <RecentResults items={items} />;
}

export function BarsHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useBarsStore((s) => s.demoHistory);
  const history = useBarsStore((s) => s.history);
  const serverRounds = useBarsStore((s) => s.historyCount);
  const serverWins = useBarsStore((s) => s.historyWinCount);
  const serverBest = useBarsStore((s) => Number(s.historyBestScore));

  if (isDemo) {
    return (
      <HistorySummary
        rounds={demoHistory.length}
        wins={demoHistory.filter((r) => r.outcome === 'win' || r.payout > 0).length}
        best={demoHistory.reduce((m, r) => Math.max(m, r.multiplier), 0)}
      />
    );
  }

  return (
    <HistorySummary
      rounds={serverRounds || history.length}
      wins={serverWins || history.filter((r) => r.outcome === 'win' || r.payout > 0).length}
      best={serverBest || history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}
