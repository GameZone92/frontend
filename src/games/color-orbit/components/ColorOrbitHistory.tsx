import {
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { colorOrbitRoundSnapshot } from '../fair';
import { useColorOrbitStore } from '../store/colorOrbitStore';
import type { ColorOrbitRound } from '../types';
import { COLORS, COLOR_LABEL } from '../utils/colorOrbit';
import { BeadDot } from './OrbitRing';

function roundMultiplier(r: ColorOrbitRound): number {
  if (r.totalStake <= 0) return 0;
  return Math.round((r.payout / r.totalStake) * 100) / 100;
}

const COLUMNS: HistoryColumn<ColorOrbitRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'landed',
    header: 'Landed',
    render: (r) => (
      <span className="inline-flex items-center gap-1.5">
        <BeadDot color={r.color} />
        {COLOR_LABEL[r.color]}
      </span>
    ),
  },
  {
    key: 'bets',
    header: 'Colors',
    render: (r) => (
      <span className="inline-flex items-center gap-1">
        {COLORS.filter((c) => r.bets[c] > 0).map((c) => (
          <BeadDot key={c} color={c} />
        ))}
      </span>
    ),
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
  fairVerifyColumn(colorOrbitRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function ColorOrbitRecent() {
  const history = useColorOrbitStore((s) => s.history);
  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(roundMultiplier(r)),
        tone: r.payout > r.totalStake ? 'win' : r.payout < r.totalStake ? 'loss' : 'neutral',
        title: COLOR_LABEL[r.color],
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function ColorOrbitHistorySummary() {
  const history = useColorOrbitStore((s) => s.history);
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Rounds the player had a stake in. */
export function ColorOrbitHistory() {
  const history = useColorOrbitStore((s) => s.history);
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={10}
      emptyText="No rounds yet — stake a color to start."
    />
  );
}
