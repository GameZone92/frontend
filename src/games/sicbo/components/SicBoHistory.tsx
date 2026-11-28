import {
  HistorySummary,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { sicBoRoundSnapshot } from '../fair';
import { useSicBoStore } from '../store/sicboStore';
import type { SicBoRound } from '../types';
import { betLabel, diceLabel, rollLabel, stakedBets } from '../utils/sicbo';
import { DiceRow } from './DieFace';

function roundMultiplier(r: SicBoRound): number {
  if (r.totalStake <= 0) return 0;
  return Math.round((r.payout / r.totalStake) * 100) / 100;
}

const COLUMNS: HistoryColumn<SicBoRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'dice',
    header: 'Dice',
    render: (r) => (
      <span className="inline-flex items-center gap-2" title={`${diceLabel(r.dice)} — ${rollLabel(r.dice)}`}>
        <DiceRow dice={r.dice} size={18} />
        <span className="text-(--g-muted)">{rollLabel(r.dice)}</span>
      </span>
    ),
  },
  {
    key: 'spots',
    header: 'Spots',
    render: (r) => {
      const staked = stakedBets(r.bets);
      return <span title={staked.map(({ bet }) => betLabel(bet)).join(' · ')}>{staked.length}</span>;
    },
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
  fairVerifyColumn(sicBoRoundSnapshot),
];

/** Win rate and best multiplier next to the history tabs. */
export function SicBoHistorySummary() {
  const history = useSicBoStore((s) => s.history);
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Rounds the player had a stake in. */
export function SicBoHistory() {
  const history = useSicBoStore((s) => s.history);
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={10}
      emptyText="No rounds yet — place a bet on the board to start."
    />
  );
}
