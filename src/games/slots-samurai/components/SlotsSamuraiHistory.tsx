import {
  GameTag,
  HistorySummary,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { slotEngine } from '../engine';
import { slotsSamuraiRoundSnapshot } from '../fair';
import { describeRecord, useSlotRecords } from '../hooks/useSlotRecords';
import type { SlotRecord } from '../types';
import { RecentChips } from './RecentChips';

const kindLabel = (r: SlotRecord) => (r.kind === 'free' ? `Free spin ${r.freeSpin?.index ?? ''}/${r.freeSpin?.awarded ?? ''}` : 'Spin');

/** Gold for big wins, green when the round returned more than it cost, grey otherwise. */
const toneOf = (r: SlotRecord): GameTagTone =>
  r.multiplier >= slotEngine.config.winTiers.big ? 'gold' : r.win > r.cost ? 'win' : 'loss';

const COLUMNS: HistoryColumn<SlotRecord>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  { key: 'kind', header: 'Round', render: kindLabel },
  { key: 'detail', header: 'Result', hideOnMobile: true, render: (r) => <span className="text-(--g-fg)/80">{describeRecord(r)}</span> },
  { key: 'bet', header: 'Bet', render: (r) => (r.cost > 0 ? `$${formatMoney(r.cost)}` : <span className="text-(--g-muted)">free</span>) },
  {
    key: 'multi',
    header: 'Multiplier',
    hideOnMobile: true,
    render: (r) =>
      r.win > 0 ? (
        <GameTag variant="result-text" tone={toneOf(r)}>
          {formatMultiplier(r.multiplier)}
        </GameTag>
      ) : (
        <span className="text-(--g-muted)">—</span>
      ),
  },
  {
    key: 'payout',
    header: 'Win',
    render: (r) =>
      r.win > 0 ? (
        <span className={r.win >= r.cost ? 'font-bold text-(--g-success)' : 'font-bold text-(--g-muted)'}>+${formatMoney(r.win)}</span>
      ) : r.cost > 0 ? (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.cost)}</span>
      ) : (
        <span className="text-(--g-muted)">$0.00</span>
      ),
  },
  fairVerifyColumn(slotsSamuraiRoundSnapshot),
];

/** Spin history chips, top-right of the stage: each spin's multiplier (0.00x, 1.33x …), like every other game. */
export function SlotsSamuraiRecent() {
  const records = useSlotRecords();
  return (
    <RecentChips
      items={records.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneOf(r),
        title: `${kindLabel(r)}: ${describeRecord(r)}`,
      }))}
    />
  );
}

export function SlotsSamuraiHistorySummary() {
  const records = useSlotRecords();
  const paid = records.filter((r) => r.kind === 'spin');
  return (
    <HistorySummary
      rounds={paid.length}
      wins={paid.filter((r) => r.win > 0).length}
      best={records.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Every spin and free spin (newest first). Rounds resolve in the browser, so this is the local list. */
export function SlotsSamuraiHistory() {
  const isDemo = useIsDemoSession();
  const records = useSlotRecords();
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      rows={records}
      pageSize={10}
      emptyText={isDemo ? 'No demo spins yet — press Spin to start.' : 'No spins yet — choose a bet and press Spin.'}
    />
  );
}
