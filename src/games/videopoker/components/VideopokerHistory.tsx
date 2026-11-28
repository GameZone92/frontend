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
import { videopokerRoundSnapshot } from '../fair';
import { useVideopokerStore } from '../store/videopokerStore';
import type { VideopokerRound } from '../types';
import { HAND_LABEL, HAND_SHORT_LABEL, handTone } from '../utils/videopoker';

const HAND_TONE: Record<ReturnType<typeof handTone>, GameTagTone> = {
  low: 'loss',
  mid: 'neutral',
  high: 'win',
  mega: 'gold',
};

const roundTone = (r: VideopokerRound): GameTagTone =>
  r.outcome === 'push' ? 'neutral' : HAND_TONE[handTone(r.handRank)];

const describe = (r: VideopokerRound) =>
  r.outcome === 'win'
    ? `${HAND_LABEL[r.handRank]} · Bet $${formatMoney(r.bet)} → +$${formatMoney(r.payout)}`
    : r.outcome === 'push'
      ? `${HAND_LABEL[r.handRank]} · Bet $${formatMoney(r.bet)} returned`
      : `${HAND_LABEL[r.handRank]} · Bet $${formatMoney(r.bet)} lost`;

const COLUMNS: HistoryColumn<VideopokerRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'hand',
    header: 'Hand',
    render: (r) => (
      <GameTag variant="result-text" tone={roundTone(r)}>
        {HAND_SHORT_LABEL[r.handRank]}
      </GameTag>
    ),
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => {
      return (
        <span className={r.multiplier > 1 ? "font-bold text-(--g-success)" : "text-(--g-muted)"}>
          {formatMultiplier(r.multiplier)}
        </span>
      );
    },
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
  fairVerifyColumn(videopokerRoundSnapshot),
];

/** Latest hands, top-right of the stage. */
export function VideopokerRecent() {
  const isDemo = useIsDemoSession();
  const history = useVideopokerStore((s) => s.history);
  const demoHistory = useVideopokerStore((s) => s.demoHistory);
  const activeHistory = isDemo ? demoHistory : history;

  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: roundTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function VideopokerHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useVideopokerStore((s) => s.history);
  const demoHistory = useVideopokerStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Hand ledger (store history, hydrated from the server when signed in). */
export function VideopokerHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useVideopokerStore((s) => s.history);
  const demoHistory = useVideopokerStore((s) => s.demoHistory);
  const fetchHistoryPage = useVideopokerStore((s) => s.fetchHistoryPage);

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
