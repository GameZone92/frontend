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
import { bingoRoundSnapshot } from '../fair';
import { useBingoStore } from '../store/bingoStore';
import type { BingoRound } from '../types';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const toneFor = (r: BingoRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.multiplier >= 10 ? 'gold' : 'win';

const describe = (r: BingoRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.totalBet)} · ${plural(r.cardCount, 'card')} · ${plural(r.totalLinesCount, 'line')} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.totalBet)} · ${plural(r.cardCount, 'card')} — no lines`;

const COLUMNS: HistoryColumn<BingoRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  { key: 'cards', header: 'Cards', render: (r) => r.cardCount },
  {
    key: 'lines',
    header: 'Lines',
    render: (r) => (
      <GameTag variant="result-text" tone={toneFor(r)}>
        {r.totalLinesCount}
      </GameTag>
    ),
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <span className={r.multiplier > 1 ? 'font-bold text-(--g-success)' : 'text-(--g-muted)'}>
        {formatMultiplier(r.multiplier)}
      </span>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.totalBet)}` },
  { key: 'payout', header: 'Payout', render: (r) => `$${formatMoney(r.payout)}` },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.totalBet;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-muted)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(bingoRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function BingoRecent() {
  const isDemo = useIsDemoSession();
  const history = useBingoStore((s) => s.history);
  const demoHistory = useBingoStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x',
        tone: toneFor(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function BingoHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useBingoStore((s) => s.history);
  const demoHistory = useBingoStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger from the local store or server pagination. */
export function BingoHistory() {
  const isDemo = useIsDemoSession();
  const hasUser = useHasUser();
  const history = useBingoStore((s) => s.history);
  const demoHistory = useBingoStore((s) => s.demoHistory);
  const fetchHistoryPage = useBingoStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={isDemo ? "No demo rounds yet — place your first bet to start." : "No rounds yet — place your first bet to start."}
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
