import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatTime,
  useHasUser,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { twistRoundSnapshot } from '../fair';
import { useTwistStore } from '../store/twistStore';
import type { TwistRoundResult } from '../types';
import { TwistGemIcon } from './TwistGemIcon';

const COLUMNS: HistoryColumn<TwistRoundResult>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: TwistRoundResult) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'gem',
    header: 'Gem',
    align: 'center',
    render: (r: TwistRoundResult) => {
      const sym = r.symbol;
      if (sym === 'emerald') {
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
            <TwistGemIcon symbol="emerald" size={14} /> Emerald
          </span>
        );
      }
      if (sym === 'amber') {
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30 text-[11px] font-bold">
            <TwistGemIcon symbol="amber" size={14} /> Amber
          </span>
        );
      }
      if (sym === 'amethyst') {
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30 text-[11px] font-bold">
            <TwistGemIcon symbol="amethyst" size={14} /> Amethyst
          </span>
        );
      }
      if (sym === 'dark_gem') {
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[11px] font-bold">
            <TwistGemIcon symbol="dark_gem" size={14} /> Skull
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-white/50 border border-white/15 text-[11px] font-bold">
          <TwistGemIcon symbol="neutral" size={14} /> Neutral
        </span>
      );
    },
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: TwistRoundResult) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'result',
    header: 'Multiplier',
    align: 'right',
    render: (r: TwistRoundResult) => {
      const isSettledWin = (r.status === 'settled' || r.outcome === 'win') && Number(r.payout) > 0;
      const isLossOrNeutral = r.outcome === 'loss' || r.symbol === 'dark_gem' || (r.status === 'settled' && !isSettledWin);
      const isActive = r.status === 'active' && !isLossOrNeutral;
      const mult = isLossOrNeutral
        ? 0
        : isSettledWin
          ? (r.cashoutMultiplier || r.multiplier || r.hitMultiplier || 0)
          : (r.hitMultiplier !== undefined && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0));
      const safeMult = Math.max(0, mult);
      const isZero = safeMult === 0;
      const tone: GameTagTone = isZero ? 'neutral' : safeMult >= 10 ? 'gold' : 'win';

      return (
        <div className="inline-flex items-center gap-1.5 justify-end">
          <GameTag tone={tone}>{safeMult > 0 ? `${safeMult.toFixed(2)}X` : '0.00X'}</GameTag>
          {isActive && safeMult > 0 && (
            <span className="text-[10px] uppercase font-bold text-emerald-400/90 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded tracking-wider">
              Active
            </span>
          )}
        </div>
      );
    },
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: TwistRoundResult) => {
      const payoutNum = Number(r.payout || 0);
      const isSettledWin = (r.status === 'settled' || r.outcome === 'win') && payoutNum > 0;
      const isActive = r.status === 'active' && r.outcome !== 'loss';
      const wonMult = r.hitMultiplier && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0);

      if (isSettledWin) {
        return (
          <span className="font-bold text-(--g-success)">
            +${formatMoney(payoutNum)}
          </span>
        );
      }

      if (isActive && wonMult > 0) {
        return (
          <span
            className="font-bold text-(--g-success)"
            title="In play - click Cash Out to collect"
          >
            In Play
          </span>
        );
      }

      return (
        <span className="text-(--g-muted)">
          $0.00
        </span>
      );
    },
  },
  fairVerifyColumn(twistRoundSnapshot),
];

function useActiveHistory(): TwistRoundResult[] {
  const isDemo = useIsDemoSession();
  const history = useTwistStore((s) => s.history);
  const demoHistory = useTwistStore((s) => s.demoHistory);
  return isDemo ? demoHistory : history;
}

export function TwistHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const demoHistory = useTwistStore((s) => s.demoHistory);
  const fetchHistoryPage = useTwistStore((s) => s.fetchHistoryPage);
  const historyRevision = useTwistStore((s) => s.historyRevision);
  const topRound = useTwistStore((s) => s.history[0]);

  // Dynamic compound refreshKey ensures immediate real-time table sync whenever round settles, cashes out, or revision increments
  const refreshKey = topRound
    ? `${topRound.id}-${topRound.status}-${topRound.payout}-${topRound.cashoutMultiplier}-${historyRevision}`
    : `rev-${historyRevision}`;

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS as any}
        getKey={(r: TwistRoundResult) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo bets placed yet."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS as any}
      getKey={(r: TwistRoundResult) => r.id}
      fetchPage={fetchHistoryPage}
      refreshKey={refreshKey}
      emptyText="No bets placed yet."
    />
  );
}

export function TwistHistorySummary() {
  const rows = useActiveHistory();

  const rounds = rows.length;
  const wins = rows.filter((r) => r.outcome === 'win' || r.payout > 0).length;
  const best = Math.max(0, ...rows.map((r) => r.cashoutMultiplier));

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}

export function TwistRecent() {
  const isDemo = useIsDemoSession();
  const history = useTwistStore((s) => s.history);
  const demoHistory = useTwistStore((s) => s.demoHistory);
  const rows = isDemo ? demoHistory : history;

  if (!rows || rows.length === 0) {
    return <RecentResults items={[]} max={10} />;
  }

  // Deduplicate by round id so no network re-fetch or race creates duplicate pills
  const uniqueMap = new Map<string, TwistRoundResult>();
  for (const r of rows) {
    if (!uniqueMap.has(r.id)) {
      uniqueMap.set(r.id, r);
    }
  }
  const uniqueRows = Array.from(uniqueMap.values());

  const items: RecentResult[] = uniqueRows.slice(0, 10).map((r) => {
    // Skull hit: show negative removed multiplier pill (like BC.Game -23.00x)
    const isSkull = r.symbol === 'dark_gem';
    if (isSkull) {
      const removed = r.removedMultiplier ?? 0;
      return {
        id: r.id,
        label: removed > 0 ? `-${removed.toFixed(2)}x` : '0.00x',
        tone: 'loss' as GameTagTone,
      };
    }

    const isSettledWin = (r.status === 'settled' || r.outcome === 'win') && Number(r.payout) > 0;
    const isLossOrNeutral = r.outcome === 'loss' || (r.status === 'settled' && !isSettledWin);
    const mult = isLossOrNeutral
      ? 0
      : isSettledWin
        ? (r.cashoutMultiplier || r.multiplier || r.hitMultiplier || 0)
        : (r.hitMultiplier !== undefined && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0));
    const safeMult = Math.max(0, mult);
    const isZero = safeMult === 0;
    const tone: GameTagTone = isZero ? 'neutral' : safeMult >= 10 ? 'gold' : 'win';

    return {
      id: r.id,
      label: safeMult > 0 ? `${safeMult.toFixed(2)}x` : '0.00x',
      tone,
    };
  });

  return (
    <RecentResults items={items} max={10} />
  );
}
