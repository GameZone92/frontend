import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  cn,
  formatMoney,
  formatMultiplier,
  formatTime,
  type GameTagTone,
  type HistoryColumn,
  useIsDemoSession,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { scratchRoundSnapshot } from '../fair';
import { useScratchStore } from '../store/scratchStore';
import type { ScratchRound } from '../types';
import { multiplierTone, SYMBOL_LABEL, SYMBOL_TONE } from '../utils/scratch';
import { ScratchSymbolIcon } from './ScratchSymbolIcon';

const chipTone = (r: ScratchRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const describe = (r: ScratchRound) =>
  r.outcome === 'win' && r.winSymbol
    ? `Three ${SYMBOL_LABEL[r.winSymbol]}s · Bet $${formatMoney(r.bet)} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} — no three of a kind`;

const COLUMNS: HistoryColumn<ScratchRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <GameTag variant="result-text" tone={chipTone(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  {
    key: 'match',
    header: 'Match',
    render: (r) =>
      r.outcome === 'win' && r.winSymbol ? (
        <span className={cn('inline-flex items-center gap-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold', SYMBOL_TONE[r.winSymbol])}>
          <ScratchSymbolIcon symbol={r.winSymbol} className="size-3.5" />
          ×3
        </span>
      ) : (
        <span className="text-(--g-muted)">—</span>
      ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) => `$${formatMoney(r.payout)}`,
  },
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
  fairVerifyColumn(scratchRoundSnapshot),
];


/** Latest cards, top-right of the stage. */
export function ScratchRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useScratchStore((s) => s.demoHistory);
  const realHistory = useScratchStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: chipTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function ScratchHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useScratchStore((s) => s.demoHistory);
  const realHistory = useScratchStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger (local rounds, paged client-side). */
export function ScratchHistory() {
  const isDemo = useIsDemoSession();
  const demoHistory = useScratchStore((s) => s.demoHistory);
  const fetchHistoryPage = useScratchStore((s) => s.fetchHistoryPage);
  const latestRoundId = useScratchStore((s) => s.history[0]?.id);

  if (isDemo) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo cards yet — buy a demo scratch card to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No cards yet — buy your first scratch card to start."
    />
  );
}
