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
import { rpsRoundSnapshot } from '../fair';
import { useRpsRuns } from '../history';
import { useRpsStore } from '../store/rpsStore';
import type { RpsRound } from '../types';
import { multiplierTone } from '../utils/rps';

const MULT_TONE: Record<ReturnType<typeof multiplierTone>, GameTagTone> = {
  low: 'win',
  mid: 'win',
  high: 'win',
  mega: 'gold',
};

const roundTone = (r: RpsRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : MULT_TONE[multiplierTone(r.multiplier)];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const describe = (r: RpsRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${plural(r.wins, 'win')} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · busted after ${plural(r.wins, 'win')}`;

const COLUMNS: HistoryColumn<RpsRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <GameTag variant="result-text" tone={roundTone(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'throws', header: 'Throws', render: (r) => r.throws.length },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">
          +${formatMoney(r.payout)}
        </span>
      ) : (
        <span className="font-bold text-(--g-danger)">
          −${formatMoney(r.bet)}
        </span>
      ),
  },
  fairVerifyColumn(rpsRoundSnapshot),
];

/** Latest runs, top-right of the stage. */
export function RpsRecent() {
  const history = useRpsRuns();
  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: roundTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function RpsHistorySummary() {
  const history = useRpsRuns();
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Run ledger: server-paged when signed in, local runs in demo mode. */
export function RpsHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useRpsStore((s) => s.demoHistory);
  const realHistory = useRpsStore((s) => s.history);
  const fetchHistoryPage = useRpsStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo runs yet. Pick a hand to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={realHistory[0]?.id}
      emptyText="No runs yet. Pick a hand to start."
    />
  );
}
