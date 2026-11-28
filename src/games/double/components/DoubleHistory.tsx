import type { ReactNode } from 'react';
import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  cn,
  formatMoney,
  formatMultiplier,
  formatTime,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { doubleRoundSnapshot } from '../fair';
import { useDoubleStore } from '../store/doubleStore';
import { useIsDemoSession } from '../../core/platform';
import type { DoubleColor, DoubleRound } from '../types';
import { colorLabel, multiplierTone } from '../utils/double';

const COLOR_BADGE: Record<DoubleColor, string> = {
  red: 'bg-(--g-danger)/15 text-(--g-danger)',
  black: 'bg-(--g-surface-3) text-(--g-fg)/80',
  green: 'bg-(--g-success)/15 text-(--g-success)',
};

const chipTone = (r: DoubleRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.multiplier) === 'mega' ? 'gold' : 'win';

function ColorBadge({ color, children }: { color: DoubleColor; children: ReactNode }) {
  return (
    <span className={cn('inline-block rounded-[6px] px-2 py-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold', COLOR_BADGE[color])}>
      {children}
    </span>
  );
}

const COLUMNS: HistoryColumn<DoubleRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'pick',
    header: 'Pick',
    render: (r) => <ColorBadge color={r.pickColor}>{colorLabel(r.pickColor)}</ColorBadge>,
  },
  {
    key: 'roll',
    header: 'Roll',
    render: (r) => (
      <ColorBadge color={r.rolledColor}>
        {r.rolledColor === 'green' ? '◆' : r.rolledNumber}
      </ColorBadge>
    ),
  },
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
  {
    key: 'payout',
    header: 'Payout',
    render: (r) => (
      <span className={cn('font-bold tabular-nums', r.payout > 0 ? 'text-(--g-success)' : 'text-(--g-muted)')}>
        ${formatMoney(r.payout)}
      </span>
    ),
  },
  {
    key: 'net',
    header: 'Net',
    render: (r) => {
      const net = r.payout - r.bet;
      return net > 0 ? (
        <span className="font-bold tabular-nums text-(--g-success)">+${formatMoney(net)}</span>
      ) : (
        <span className="font-bold tabular-nums text-(--g-danger)">−${formatMoney(-net)}</span>
      );
    },
  },
  fairVerifyColumn(doubleRoundSnapshot),
];

/** Latest spins, top-right of the stage. */
export function DoubleRecent() {
  const recentGlobalSpins = useDoubleStore((s) => s.recentGlobalSpins);
  return (
    <RecentResults
      items={recentGlobalSpins.slice(0, 10).map((r) => ({
        id: r.id,
        label: `${r.winningColor === 'green' ? '★ ' : ''}${r.winningNumber}`,
        tone: r.winningColor === 'green' ? 'gold' : r.winningColor === 'red' ? 'loss' : 'win',
        title: `${colorLabel(r.winningColor)} ${r.winningNumber} (${r.winningColor === 'green' ? '14x' : '2x'})`,
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function DoubleHistorySummary() {
  const history = useDoubleStore((s) => s.history);
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}


/** Round ledger: local rounds in demo mode, server-paginated (20 per page) when logged in. */
export function DoubleHistory() {
  const history = useDoubleStore((s) => s.history);
  const fetchHistoryPage = useDoubleStore((s) => s.fetchHistoryPage);
  const isDemo = useIsDemoSession();
  const latestRoundId = useDoubleStore((s) => s.history[0]?.id);

  if (isDemo) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={history}
        pageSize={10}
        emptyText="No demo spins yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={latestRoundId}
      emptyText="No spins yet — place your first bet to start."
    />
  );
}
