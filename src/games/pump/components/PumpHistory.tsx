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
import { pumpRoundSnapshot } from '../fair';
import { usePumpStore } from '../store/pumpStore';
import type { PumpRound } from '../types';
import { DIFFICULTY_CONFIGS } from '../utils/pump';

const PAGE_SIZE = 10;

const toneFor = (r: PumpRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

const COLUMNS: HistoryColumn<PumpRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: PumpRound) => (
      <span className="font-mono text-xs text-white/50">
        {formatDateTime(new Date(r.timestamp).toISOString())}
      </span>
    ),
  },
  {
    key: 'difficulty',
    header: 'Difficulty',
    render: (r: PumpRound) => {
      const config = DIFFICULTY_CONFIGS[r.difficulty];
      return (
        <span
          className="font-semibold text-xs capitalize"
          style={{ color: config?.color ?? 'var(--g-danger)' }}
        >
          {r.difficulty}
        </span>
      );
    },
  },
  {
    key: 'result',
    header: 'Multiplier',
    render: (r: PumpRound) => (
      <GameTag tone={toneFor(r)}>
        {r.outcome === 'win' ? formatMultiplier(r.multiplier) : 'Popped'}
      </GameTag>
    ),
  },
  {
    key: 'pumps',
    header: 'Pumps',
    render: (r: PumpRound) => {
      const maxPumps = r.maxSteps ?? DIFFICULTY_CONFIGS[r.difficulty]?.maxPumps;
      return (
        <span className="font-mono text-xs font-semibold text-white/90">
          {maxPumps ? `${r.pumpsCompleted}/${maxPumps}` : r.pumpsCompleted}
        </span>
      );
    },
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: PumpRound) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: PumpRound) => (
      <span
        className={`font-mono text-xs font-bold ${
          r.payout > 0 ? 'text-emerald-400' : 'text-white/40'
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
    render: (r: PumpRound) => {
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
          <span className="font-mono text-xs font-bold text-rose-400">
            −${formatMoney(Math.abs(net))}
          </span>
        );
      }
      return <span className="font-mono text-xs font-bold text-white/40">$0.00</span>;
    },
  },
  fairVerifyColumn(pumpRoundSnapshot),
];

export function PumpHistory() {
  const isDemo = useIsDemoSession();
  const hasUser = useHasUser();
  const demoHistory = usePumpStore((s) => s.demoHistory);
  const latestRoundId = usePumpStore((s) => s.lastResult?.roundId ?? s.history[0]?.id);
  const fetchHistoryPage = usePumpStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        rows={demoHistory}
        columns={COLUMNS}
        getKey={(r) => r.id}
        pageSize={PAGE_SIZE}
        emptyText="No demo rounds yet — start pumping to test your strategy."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No rounds yet — place your first real bet to start."
    />
  );
}

export function PumpRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = usePumpStore((s) => s.demoHistory);
  const history = usePumpStore((s) => s.history);
  const activeList = isDemo ? demoHistory : history;

  const items: RecentResult[] = activeList.slice(0, 15).map((r) => ({
    id: r.id,
    label: r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x',
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

export function PumpHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = usePumpStore((s) => s.demoHistory);
  const history = usePumpStore((s) => s.history);
  const activeList = isDemo ? demoHistory : history;

  const rounds = activeList.length;
  const wins = activeList.filter((r) => r.outcome === 'win').length;
  const best = activeList.reduce((max, r) => Math.max(max, r.multiplier), 0);

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}

