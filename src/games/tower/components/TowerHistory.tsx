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
import { towerRoundSnapshot } from '../fair';
import { useTowerStore } from '../store/towerStore';
import type { TowerRound } from '../types';
import { DIFFICULTY_PRESETS, multiplierTone } from '../utils/tower';

const labelFor = (diff: string) => DIFFICULTY_PRESETS.find((p) => p.id === diff)?.label ?? diff;

const toneFor = (r: TowerRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

const describe = (r: TowerRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${r.rowsCleared}/${r.totalRows} rows · ${labelFor(r.difficulty)} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · busted on row ${r.rowsCleared + 1} · ${labelFor(r.difficulty)}`;

const COLUMNS: HistoryColumn<TowerRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <GameTag variant="result-text" tone={toneFor(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'rows', header: 'Rows', render: (r) => `${r.rowsCleared}/${r.totalRows}` },
  {
    key: 'difficulty',
    header: 'Difficulty',
    hideOnMobile: true,
    render: (r) => labelFor(r.difficulty),
  },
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
  fairVerifyColumn(towerRoundSnapshot),
];

/** Latest climbs, top-right of the stage. */
export function TowerRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useTowerStore((s) => s.demoHistory);
  const realHistory = useTowerStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneFor(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function TowerHistorySummary() {
  const isDemo = useIsDemoSession();
  const demoHistory = useTowerStore((s) => s.demoHistory);
  const realHistory = useTowerStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function TowerHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useTowerStore((s) => s.demoHistory);
  const realHistory = useTowerStore((s) => s.history);
  const fetchHistoryPage = useTowerStore((s) => s.fetchHistoryPage);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo climbs yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={realHistory[0]?.id}
      emptyText="No climbs yet — place your first bet to start."
    />
  );
}
