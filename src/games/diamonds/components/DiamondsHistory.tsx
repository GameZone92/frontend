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
import { diamondsRoundSnapshot } from '../fair';
import { useDiamondsStore } from '../store/diamondsStore';
import type { DiamondsRound } from '../types';
import { DiamondsGemGraphic } from './DiamondsGemGraphic';

const PAGE_SIZE = 10;

const toneFor = (r: DiamondsRound): GameTagTone =>
  r.multiplier >= 10 ? 'gold' : r.multiplier >= 2.0 ? 'win' : r.multiplier > 0 ? 'info' : 'loss';

const COLUMNS: HistoryColumn<DiamondsRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: DiamondsRound) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'hand',
    header: 'Hand',
    render: (r: DiamondsRound) => (
      <span className="font-semibold text-xs text-white">
        {r.combinationName}
      </span>
    ),
  },
  {
    key: 'gems',
    header: 'Diamonds',
    render: (r: DiamondsRound) => {
      const hasMatches = r.matchedIndices.length > 0;
      return (
        <div className="flex items-center gap-1.5 py-0.5">
          {r.diamonds.map((color, idx) => {
            const isMatched = hasMatches ? r.matchedIndices.includes(idx) : false;
            const isDim = hasMatches && !isMatched;
            return (
              <div
                key={idx}
                className={`transition-all duration-200 ${
                  isMatched ? 'scale-110' : ''
                }`}
              >
                <DiamondsGemGraphic
                  color={color}
                  size={20}
                  isWinning={isMatched}
                  dim={isDim}
                />
              </div>
            );
          })}
        </div>
      );
    },
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: DiamondsRound) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'result',
    header: 'Multiplier',
    align: 'right',
    render: (r: DiamondsRound) => (
      <GameTag tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: DiamondsRound) => (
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
    render: (r: DiamondsRound) => {
      const net = r.profit !== undefined ? r.profit : Number((r.payout - r.bet).toFixed(2));
      const isProfit = net > 0;
      const isLoss = net < 0;
      return (
        <span
          className={`font-mono text-xs font-bold ${
            isProfit
              ? 'text-emerald-400'
              : isLoss
                ? 'text-rose-400'
                : 'text-white/40'
          }`}
        >
          {isProfit
            ? `+$${formatMoney(net)}`
            : isLoss
              ? `-$${formatMoney(Math.abs(net))}`
              : '$0.00'}
        </span>
      );
    },
  },
  fairVerifyColumn(diamondsRoundSnapshot),
];

export function DiamondsHistory() {
  const isDemo = useIsDemoSession();
  const hasUser = useHasUser();
  const demoHistory = useDiamondsStore((s) => s.demoHistory);
  const latestRoundId = useDiamondsStore((s) => s.lastResult?.roundId);
  const fetchHistoryPage = useDiamondsStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        rows={demoHistory}
        columns={COLUMNS}
        getKey={(r) => r.id}
        pageSize={PAGE_SIZE}
        emptyText="No demo rounds yet — roll to test your luck."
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

export function DiamondsRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useDiamondsStore((s) => s.demoHistory);
  const history = useDiamondsStore((s) => s.history);
  const activeList = isDemo ? demoHistory : history;

  const items: RecentResult[] = activeList.slice(0, 15).map((r) => ({
    id: r.id,
    label: formatMultiplier(r.multiplier),
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

export function DiamondsHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useDiamondsStore((s) => s.demoHistory);
  const history = useDiamondsStore((s) => s.history);
  const activeList = isDemo ? demoHistory : history;

  const rounds = activeList.length;
  const wins = activeList.filter((r) => r.multiplier >= 2.0).length;
  const best = activeList.reduce((max, r) => Math.max(max, r.multiplier), 0);

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}
