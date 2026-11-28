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
import { dartsRoundSnapshot } from '../fair';
import { useDartsRounds } from '../hooks/useDartsRounds';
import type { DartsRound } from '../types';
import { ringLabel } from '../utils/darts';

/** Chip tone: losses muted, wins green, bullseyes gold. */
const toneOf = (r: DartsRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.ring === 0 ? 'gold' : 'win';

const describe = (r: DartsRound) =>
  `Bet $${formatMoney(r.bet)} · ${r.risk} difficulty · ${ringLabel(r.risk, r.ring).toLowerCase()} → $${formatMoney(r.payout)}`;

const COLUMNS: HistoryColumn<DartsRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'multiplier',
    header: 'Multiplier',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'risk',
    header: 'Difficulty',
    hideOnMobile: true,
    render: (r) => <span className="capitalize">{r.risk}</span>,
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet - r.payout)}</span>
      ),
  },
  fairVerifyColumn(dartsRoundSnapshot),
];

/** Latest throws, top-right of the stage. */
export function DartsRecent() {
  const history = useDartsRounds();
  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneOf(r),
        title: describe(r),
      }))}
    />
  );
}

export function DartsHistorySummary() {
  const history = useDartsRounds();
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

export function DartsHistory() {
  const history = useDartsRounds();
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={10}
      emptyText="No throws yet — place a bet to start."
    />
  );
}
