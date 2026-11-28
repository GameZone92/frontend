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
import { colorDiceRoundSnapshot } from '../fair';
import { useColorDiceRounds } from '../hooks/useColorDiceRounds';
import type { ColorDiceRound } from '../types';
import { COLORS, COLOR_LABEL, diceLabel } from '../utils/colorDice';
import { ColorDieIcon } from './ColorDiceDie';
import { ColorTile, SparkBadge } from './ColorFace';

function roundMultiplier(r: ColorDiceRound): number {
  if (r.totalStake <= 0) return 0;
  return Math.round((r.payout / r.totalStake) * 100) / 100;
}

const COLUMNS: HistoryColumn<ColorDiceRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'dice',
    header: 'Dice',
    render: (r) => (
      <span className="inline-flex items-center gap-1" title={diceLabel(r.dice)}>
        {r.dice.map((d, i) => (
          <ColorDieIcon key={i} color={d} />
        ))}
      </span>
    ),
  },
  {
    key: 'spark',
    header: 'Spark',
    render: (r) =>
      r.spark ? (
        <span className="inline-flex items-center gap-1.5" title={`${COLOR_LABEL[r.spark.color]} ${r.spark.multiplier}× per die`}>
          <ColorTile color={r.spark.color} />
          <SparkBadge multiplier={r.spark.multiplier} />
        </span>
      ) : (
        <span className="text-(--g-muted)">—</span>
      ),
  },
  {
    key: 'bets',
    header: 'Colors',
    render: (r) => (
      <span className="inline-flex items-center gap-1">
        {COLORS.filter((c) => r.bets[c] > 0).map((c) => (
          <ColorTile key={c} color={c} />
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
  fairVerifyColumn(colorDiceRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function ColorDiceRecent() {
  const history = useColorDiceRounds();
  return (
    <RecentResults
      items={history.map((r) => ({
        id: r.id,
        label: formatMultiplier(roundMultiplier(r)),
        tone: r.payout > r.totalStake ? 'win' : r.payout < r.totalStake ? 'loss' : 'neutral',
        title: diceLabel(r.dice),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function ColorDiceHistorySummary() {
  const history = useColorDiceRounds();
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.payout > r.totalStake).length}
      best={history.reduce((m, r) => Math.max(m, roundMultiplier(r)), 0)}
    />
  );
}

/** Rounds the player had a stake in. */
export function ColorDiceHistory() {
  const history = useColorDiceRounds();
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={history}
      pageSize={10}
      emptyText="No rounds yet — stake a color on the board to start."
    />
  );
}
