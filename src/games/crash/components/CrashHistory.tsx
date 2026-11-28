import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { crashRoundSnapshot } from '../fair';
import { useCrashStore } from '../store/crashStore';
import { multiplierTone } from '../utils/crash';
import type { Round } from '../types';

const TONE: Record<ReturnType<typeof multiplierTone>, GameTagTone> = {
  low: 'loss',
  mid: 'neutral',
  high: 'win',
  mega: 'gold',
};

const toneOf = (r: Round) => TONE[multiplierTone(r.crashPoint)];

const describe = (r: Round) =>
  r.bet > 0
    ? `Bet $${r.bet.toFixed(2)} · ${
        r.cashedOutAt != null
          ? `Cashed @ ${formatMultiplier(r.cashedOutAt)} (+$${r.payout.toFixed(2)})`
          : 'Lost'
      }`
    : 'Did not bet';

const COLUMNS: HistoryColumn<Round>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'crash',
    header: 'Crash',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.crashPoint)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => (r.bet > 0 ? `$${formatMoney(r.bet)}` : '—') },
  {
    key: 'cashed',
    header: 'Cashed',
    render: (r) => (r.cashedOutAt != null ? formatMultiplier(r.cashedOutAt) : '—'),
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.bet <= 0 ? (
        <span className="text-(--g-muted)">—</span>
      ) : r.cashedOutAt != null ? (
        <span className="font-bold text-(--g-success)">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet)}</span>
      ),
  },
  fairVerifyColumn(crashRoundSnapshot),
];

/** Latest crash points, top-right of the stage. */
export function CrashRecent() {
  const history = useCrashStore((s) => s.history);
  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.crashPoint),
        tone: toneOf(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate (rounds you bet on) and highest crash point next to the history tabs. */
export function CrashHistorySummary() {
  const history = useCrashStore((s) => s.history);
  const placed = history.filter((r) => r.bet > 0);
  return (
    <HistorySummary
      rounds={placed.length}
      wins={placed.filter((r) => r.cashedOutAt != null).length}
      best={history.reduce((m, r) => Math.max(m, r.crashPoint), 0)}
    />
  );
}

/** Round ledger (local, persisted rounds). */
export function CrashHistory() {
  const history = useCrashStore((s) => s.history);
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={8}
      emptyText="No rounds yet — place your first bet to start."
    />
  );
}
