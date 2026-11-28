import {
  HistorySummary,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type HistoryColumn,
  cn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { isDemoSession } from '../../core/platform';
import { parityRoundSnapshot } from '../fair';
import { useParityStore } from '../store/parityStore';
import type { ParityRound } from '../types';

const COLUMNS: HistoryColumn<ParityRound>[] = [
  {
    key: 'period',
    header: 'Period',
    render: (r) => (
      <span className="font-mono font-semibold text-white">
        #{r.periodId.slice(-6)}
      </span>
    ),
  },
  {
    key: 'time',
    header: 'Time',
    render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>,
  },
  {
    key: 'landed',
    header: 'Result',
    align: 'left',
    render: (r) => {
      const isZero = r.winningNumber === 0;
      const isFive = r.winningNumber === 5;
      const isRed = r.winningColors.includes('red') && !isZero;

      let bg = 'bg-emerald-500';
      if (isZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)]';
      else if (isFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)]';
      else if (isRed) bg = 'bg-rose-500';

      const colorText = r.winningColors
        .map((c) => c.charAt(0).toUpperCase() + c.slice(1))
        .join(' + ');

      return (
        <span className="inline-flex items-center gap-2">
          <span
            className={cn(
              'flex size-5.5 items-center justify-center rounded-full text-[10px] font-black text-white ring-1 ring-white/20',
              bg,
            )}
          >
            {r.winningNumber}
          </span>
          <span className="text-xs font-semibold text-white">
            {colorText}
          </span>
        </span>
      );
    },
  },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <span
        className={
          r.payout > r.totalStake
            ? 'font-bold text-emerald-400'
            : r.payout === r.totalStake && r.totalStake > 0
            ? 'font-bold text-(--g-muted)'
            : 'text-(--g-muted)'
        }
      >
        {formatMultiplier(r.multiplier)}
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    render: (r) => `$${formatMoney(r.totalStake)}`,
  },
  {
    key: 'net',
    header: 'Net Payout',
    render: (r) => {
      const net = Math.round((r.payout - r.totalStake) * 100) / 100;
      if (net > 0) {
        return <span className="font-bold text-emerald-400">+${formatMoney(net)}</span>;
      }
      if (net < 0) {
        return <span className="font-bold text-rose-400">-${formatMoney(-net)}</span>;
      }
      return <span className="font-bold text-(--g-muted)">$0.00</span>;
    },
  },
  fairVerifyColumn(parityRoundSnapshot),
];

export function ParityHistorySummary() {
  const isDemo = isDemoSession();
  const history = useParityStore((s) => (isDemo ? s.demoHistory : s.history));

  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

export function ParityHistory() {
  const isDemo = isDemoSession();
  const history = useParityStore((s) => (isDemo ? s.demoHistory : s.history));

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={10}
      emptyText="No rounds played yet — place chips on Color or Number to start."
    />
  );
}

