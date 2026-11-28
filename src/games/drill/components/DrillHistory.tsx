import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  getPlatform,
  isDemoSession,
  useHasUser,
  useIsDemoSession,
  type GameTagTone,
  type HistoryColumn,
  type HistoryPage,
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { drillRoundSnapshot } from '../fair';
import { useDrillStore, mapBetToDrillRound } from '../store/drillStore';
import { fetchDrillHistory } from '../api';
import type { DrillRound } from '../types';
import { DRILLS_CONFIG } from '../utils/drill';

const toneFor = (r: DrillRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : r.chosenMultiplier >= 10 ? 'gold' : 'win';

const activePageRequests = new Map<number, Promise<HistoryPage<DrillRound> | null>>();

async function fetchDrillPage(pageIndex: number): Promise<HistoryPage<DrillRound> | null> {
  if (isDemoSession() || !getPlatform().session.hasUser()) {
    return null;
  }

  const existing = activePageRequests.get(pageIndex);
  if (existing) {
    return existing;
  }

  const req = (async () => {
    try {
      const response = await fetchDrillHistory({
        page: pageIndex + 1,
        limit: 10,
      });

      if (!response?.success || !response?.data) return null;
      const rawData = response.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
          ? rawData
          : [];
      const rounds = items.map(mapBetToDrillRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useDrillStore.getState();
        if (state.history.length === 0) {
          useDrillStore.setState({ history: rounds });
        }
      }

      return {
        items: rounds,
        totalPages: rawData?.pagination?.totalPages || 1,
      };
    } catch {
      return null;
    } finally {
      activePageRequests.delete(pageIndex);
    }
  })();

  activePageRequests.set(pageIndex, req);
  return req;
}

const COLUMNS: HistoryColumn<DrillRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: DrillRound) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'drill',
    header: 'Drill',
    render: (r: DrillRound) => {
      const cfg = DRILLS_CONFIG[r.chosenDrill];
      return (
        <span
          className="font-semibold text-xs flex items-center gap-1"
          style={{ color: cfg?.color ?? '#38bdf8' }}
        >
          <span>{cfg?.symbol}</span>
          <span>{cfg?.name}</span>
        </span>
      );
    },
  },
  {
    key: 'bet',
    header: 'Bet',
    align: 'right',
    render: (r: DrillRound) => <span className="font-mono text-xs">${formatMoney(r.bet)}</span>,
  },
  {
    key: 'target',
    header: 'Target',
    align: 'right',
    render: (r: DrillRound) => (
      <span className="font-mono text-xs text-zinc-300 font-semibold">
        {formatMultiplier(r.target)}
      </span>
    ),
  },
  {
    key: 'result',
    header: 'Reached',
    align: 'right',
    render: (r: DrillRound) => (
      <GameTag tone={toneFor(r)}>
        {formatMultiplier(r.chosenMultiplier)}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    align: 'right',
    render: (r: DrillRound) => (
      <span
        className={`font-mono text-xs font-bold ${
          r.payout > 0 ? 'text-emerald-400' : 'text-white/40'
        }`}
      >
        {r.payout > 0 ? `+$${formatMoney(r.payout)}` : '$0.00'}
      </span>
    ),
  },
  fairVerifyColumn(drillRoundSnapshot),
];

function useActiveHistory(): DrillRound[] {
  const isDemo = isDemoSession();
  const history = useDrillStore((s) => s.history);
  const demoHistory = useDrillStore((s) => s.demoHistory);
  return isDemo ? (demoHistory.length > 0 ? demoHistory : history) : history;
}

export function DrillHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useDrillStore((s) => s.history[0]?.id);
  const demoHistory = useDrillStore((s) => s.demoHistory);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo rounds yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchDrillPage}
      refreshKey={latestRoundId}
      emptyText="No drills yet — place your first bet to start."
    />
  );
}

export function DrillRecent() {
  const history = useActiveHistory();
  const items: RecentResult[] = history.map((r) => ({
    id: r.id,
    label: r.outcome === 'win' ? formatMultiplier(r.target) : formatMultiplier(r.chosenMultiplier),
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

export function DrillHistorySummary() {
  const history = useActiveHistory();
  const rounds = history.length;
  const wins = history.filter((r) => r.outcome === 'win').length;
  const best = Math.max(0, ...history.map((r) => r.chosenMultiplier));

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}
