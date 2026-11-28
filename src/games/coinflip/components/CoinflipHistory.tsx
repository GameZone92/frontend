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
import { coinflipRoundSnapshot } from '../fair';
import { useCoinflipStore } from '../store/coinflipStore';
import type { CoinflipRound } from '../types';
import { multiplierTone } from '../utils/coinflip';

const flips = (n: number) => `${n} flip${n === 1 ? '' : 's'}`;

const describe = (r: CoinflipRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${flips(r.steps)} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · busted after ${flips(r.steps)}`;

const chipTone = (r: CoinflipRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const COLUMNS: HistoryColumn<CoinflipRound>[] = [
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
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'flips', header: 'Flips', render: (r) => r.steps },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet)}</span>
      ),
  },
  fairVerifyColumn(coinflipRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function CoinflipRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useCoinflipStore((s) => s.demoHistory);
  const history = useCoinflipStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: chipTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function CoinflipHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useCoinflipStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function CoinflipHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useCoinflipStore((s) => s.history[0]?.id);
  const demoHistory = useCoinflipStore((s) => s.demoHistory);
  const fetchHistoryPage = useCoinflipStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo flips yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No flips yet — place your first bet to start."
    />
  );
}
