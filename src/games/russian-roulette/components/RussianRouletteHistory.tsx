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
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { rouletteRoundSnapshot } from '../fair';
import { useRouletteRounds } from '../history';
import { useRussianRouletteStore } from '../store/russianRouletteStore';
import type { RouletteRound } from '../types';
import { bulletsLabel, shotsLabel } from '../utils/russianRoulette';

const ended = (r: RouletteRound) => (r.outcome === 'win' ? 'Enemy shot' : 'You were shot');

const describe = (r: RouletteRound) =>
  `Bet $${formatMoney(r.bet)} · ${bulletsLabel(r.bullets)} · ${shotsLabel(r.shooters.length)} · ${ended(r).toLowerCase()}` +
  (r.outcome === 'win' ? ` → +$${formatMoney(r.payout)}` : '');

const COLUMNS: HistoryColumn<RouletteRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'result',
    header: 'Result',
    render: (r) => (
      <GameTag variant="result-text" tone={r.outcome === 'win' ? 'win' : 'loss'}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'bullets', header: 'Bullets', render: (r) => r.bullets },
  { key: 'shots', header: 'Shots', hideOnMobile: true, render: (r) => r.shooters.length },
  { key: 'ended', header: 'Ended by', hideOnMobile: true, render: ended },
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
  fairVerifyColumn(rouletteRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function RussianRouletteRecent() {
  const rounds = useRouletteRounds();
  return (
    <RecentResults
      items={rounds.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: r.outcome === 'win' ? 'win' : 'loss',
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function RussianRouletteHistorySummary() {
  const rounds = useRouletteRounds();
  return (
    <HistorySummary
      rounds={rounds.length}
      wins={rounds.filter((r) => r.outcome === 'win').length}
      best={rounds.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

const EMPTY_TEXT = 'No rounds yet. Load the cylinder and press Fire to start.';

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function RussianRouletteHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useRussianRouletteStore((s) => s.demoHistory);
  const history = useRussianRouletteStore((s) => s.history);
  const fetchHistoryPage = useRussianRouletteStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText={EMPTY_TEXT}
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={history[0]?.id}
      emptyText={EMPTY_TEXT}
    />
  );
}
