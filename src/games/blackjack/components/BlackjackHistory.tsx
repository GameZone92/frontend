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
import { blackjackRoundSnapshot } from '../fair';
import { useBlackjackStore } from '../store/blackjackStore';
import type { BlackjackRound } from '../types';
import { outcomeLabel, outcomeTone } from '../utils/blackjack';

const TONE: Record<ReturnType<typeof outcomeTone>, GameTagTone> = {
  win: 'win',
  push: 'neutral',
  loss: 'loss',
  mega: 'gold',
};

const stakeOf = (r: BlackjackRound) => (r.doubled ? r.bet * 2 : r.bet);

function roundMultiplier(r: BlackjackRound): number {
  const stake = stakeOf(r);
  if (stake <= 0) return 0;
  return Math.round((r.payout / stake) * 100) / 100;
}

const isWin = (r: BlackjackRound) =>
  r.outcome === 'player-win' || r.outcome === 'dealer-bust' || r.outcome === 'player-blackjack';

const describe = (r: BlackjackRound) =>
  `${outcomeLabel(r.outcome)} · You ${r.playerTotal} vs Dealer ${r.dealerTotal} · Bet $${formatMoney(r.bet)}${r.doubled ? ' (2×)' : ''} → $${formatMoney(r.payout)}`;

const COLUMNS: HistoryColumn<BlackjackRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'outcome',
    header: 'Outcome',
    render: (r) => (
      <GameTag variant="result-text" tone={TONE[outcomeTone(r.outcome)]}>
        {outcomeLabel(r.outcome)}
      </GameTag>
    ),
  },
  {
    key: 'totals',
    header: 'You / Dealer',
    render: (r) => `${r.playerTotal} / ${r.dealerTotal}`,
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => {
      const mult = roundMultiplier(r);
      return (
        <span className={mult > 1 ? "font-bold text-(--g-success)" : "text-(--g-muted)"}>
          {formatMultiplier(mult)}
        </span>
      );
    },
  },
  {
    key: 'bet',
    header: 'Bet',
    render: (r) => (
      <>
        ${formatMoney(r.bet)}
        {r.doubled ? <span className="ml-1 text-(length:--g-text-2xs) text-(--g-muted)">2×</span> : null}
      </>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) => `$${formatMoney(r.payout)}`,
  },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - stakeOf(r);
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-muted)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(blackjackRoundSnapshot),
];

/** Latest hands, top-right of the stage. */
export function BlackjackRecent() {
  const isDemo = useIsDemoSession();
  const history = useBlackjackStore((s) => s.history);
  const demoHistory = useBlackjackStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(roundMultiplier(r)),
        tone: TONE[outcomeTone(r.outcome)],
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function BlackjackHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useBlackjackStore((s) => s.history);
  const demoHistory = useBlackjackStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter(isWin).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Hand ledger (local session rounds). */
export function BlackjackHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useBlackjackStore((s) => s.history);
  const demoHistory = useBlackjackStore((s) => s.demoHistory);
  const fetchHistoryPage = useBlackjackStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={isDemo ? "No demo hands yet — place a demo bet to start." : "No hands yet — place your first bet to start."}
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText="No hands yet — place your first bet to start."
    />
  );
}
