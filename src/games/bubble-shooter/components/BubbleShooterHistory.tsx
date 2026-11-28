import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { bubbleShooterRoundSnapshot } from '../fair';
import { useBubbleShooterStore } from '../store/bubbleShooterStore';
import type { BubbleBet } from '../types';
import { formatBubble } from '../utils/bubbleShooter';

const bubbleLabel = (r: BubbleBet) =>
  r.kind === 'mystery' ? 'Mystery' : r.kind === 'gift' ? `Jackpot ${formatBubble(r.offered ?? 0)}` : formatBubble(r.offered ?? 0);

/** Jackpots and big mystery rewards in gold, other gains green, the rest grey. */
const toneOf = (r: BubbleBet): GameTagTone =>
  (r.kind === 'gift' && r.popped) || (r.kind === 'mystery' && r.multiplier >= 2) ? 'gold' : r.outcome === 'win' ? 'win' : 'loss';

const describe = (r: BubbleBet) =>
  `Bet $${formatMoney(r.bet)} on ${bubbleLabel(r)} → ${
    r.popped ? `${formatMultiplier(r.multiplier)}, $${formatMoney(r.payout)}` : 'the axe flew out of its hands, 0.00x'
  }`;

const COLUMNS: HistoryColumn<BubbleBet>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  { key: 'bubble', header: 'Bubble', render: bubbleLabel },
  {
    key: 'result',
    header: 'Result',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.payout === 0 ? (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet)}</span>
      ) : (
        <span className={r.outcome === 'win' ? 'font-bold text-(--g-success)' : 'font-bold text-(--g-muted)'}>
          +${formatMoney(r.payout)}
        </span>
      ),
  },
  fairVerifyColumn(bubbleShooterRoundSnapshot),
];

function useBets() {
  const isDemo = useIsDemoSession();
  return useBubbleShooterStore((s) => (isDemo ? s.demoHistory : s.history));
}

/** Latest throws, top-right of the stage. */
export function BubbleShooterRecent() {
  const bets = useBets();
  return (
    <RecentResults
      items={bets.map((r) => ({ id: r.id, label: formatMultiplier(r.multiplier), tone: toneOf(r), title: describe(r) }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function BubbleShooterHistorySummary() {
  const bets = useBets();
  return (
    <HistorySummary
      rounds={bets.length}
      wins={bets.filter((r) => r.outcome === 'win').length}
      best={bets.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Every throw. They resolve in the browser, so this is always the local list. */
export function BubbleShooterHistory() {
  const isDemo = useIsDemoSession();
  const bets = useBets();
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={bets}
      pageSize={10}
      emptyText={isDemo ? 'No demo chops yet — place a demo bet to start.' : 'No chops yet — place your first bet to start.'}
    />
  );
}
