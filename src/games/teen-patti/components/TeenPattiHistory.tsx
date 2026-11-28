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
import { teenPattiRoundSnapshot } from '../fair';
import { useTeenPattiStore } from '../store/teenPattiStore';
import type { TeenPattiRound, TeenPattiWinner } from '../types';
import { HAND_LABEL, winnerLabel } from '../utils/teenPatti';

function roundMultiplier(r: TeenPattiRound): number {
  if (r.totalStake <= 0) return 0;
  return Math.round((r.payout / r.totalStake) * 100) / 100;
}

const WINNER_TONE: Record<TeenPattiWinner, GameTagTone> = {
  a: 'info',
  b: 'accent',
  tie: 'gold',
};

const COLUMNS: HistoryColumn<TeenPattiRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'winner',
    header: 'Winner',
    render: (r) => (
      <GameTag variant="result-text" tone={WINNER_TONE[r.winner]}>
        {winnerLabel(r.winner)}
      </GameTag>
    ),
  },
  {
    key: 'hands',
    header: 'A / B',
    render: (r) => `${HAND_LABEL[r.rankA]} / ${HAND_LABEL[r.rankB]}`,
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <span className={r.payout > r.totalStake ? 'font-bold text-(--g-success)' : 'text-(--g-muted)'}>
        {formatMultiplier(roundMultiplier(r))}
      </span>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.totalStake)}` },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.totalStake;
      if (net > 0) return <span className="font-bold text-(--g-success)">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-(--g-danger)">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-(--g-muted)">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(teenPattiRoundSnapshot),
];

/** Win rate and best multiplier next to the history tabs. */
export function TeenPattiHistorySummary() {
  const isDemo = useIsDemoSession();
  const realHistory = useTeenPattiStore((s) => s.history);
  const demoHistory = useTeenPattiStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Rounds the player had a stake in: the server's for a signed-in player, local ones in demo. */
export function TeenPattiHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useTeenPattiStore((s) => s.history);
  const demoHistory = useTeenPattiStore((s) => s.demoHistory);
  const fetchHistoryPage = useTeenPattiStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={isDemo ? demoHistory : history}
        pageSize={10}
        emptyText={
          isDemo
            ? 'No demo rounds yet — place a demo bet on the table to start.'
            : 'No rounds yet — place a bet on the table to start.'
        }
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText="No rounds yet — place a bet on the table to start."
    />
  );
}
