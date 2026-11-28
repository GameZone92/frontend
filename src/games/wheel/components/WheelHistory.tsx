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
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { wheelRoundSnapshot } from '../fair';
import { useWheelStore, mapBetToWheelRound } from '../store/wheelStore';
import { multiplierTone } from '../utils/wheel';
import type { WheelRound } from '../types';

const activePageRequests = new Map<number, Promise<HistoryPage<WheelRound> | null>>();

async function fetchWheelPage(pageIndex: number): Promise<HistoryPage<WheelRound> | null> {
  if (isDemoSession() || !getPlatform().session.hasUser()) {
    return null;
  }

  const existing = activePageRequests.get(pageIndex);
  if (existing) {
    return existing;
  }

  const req = (async () => {
    try {
      const response = await getPlatform().api.get(
        `/spin/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData?.success || !responseData?.data) return null;
      const rawData = responseData.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
          ? rawData
          : [];
      const rounds = items.map(mapBetToWheelRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useWheelStore.getState();
        if (state.history.length === 0) {
          useWheelStore.setState({ history: rounds });
        }
      }

      return {
        items: rounds,
        totalPages: rawData?.pagination?.totalPages || responseData.pagination?.totalPages || 1,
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

/** Chip tone: busts muted, wins green, top slices gold. */
const toneOf = (r: WheelRound): GameTagTone => {
  const t = multiplierTone(r.multiplier, r.risk);
  if (t === 'low') return 'loss';
  if (t === 'mega' || t === 'med-3') return 'gold';
  return r.outcome === 'win' ? 'win' : 'neutral';
};

const describe = (r: WheelRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${r.segments} seg · ${r.risk} risk → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · ${r.segments} seg · ${r.risk} risk → returned $${formatMoney(r.payout)}`;

const COLUMNS: HistoryColumn<WheelRound>[] = [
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
  { key: 'segments', header: 'Seg', hideOnMobile: true, render: (r) => r.segments },
  {
    key: 'risk',
    header: 'Risk',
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
  fairVerifyColumn(wheelRoundSnapshot),
];

/** Latest spins, top-right of the stage. */
export function WheelRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useWheelStore((s) => s.demoHistory);
  const history = useWheelStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: toneOf(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function WheelHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useWheelStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function WheelHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useWheelStore((s) => s.history[0]?.id);
  const demoHistory = useWheelStore((s) => s.demoHistory);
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
      fetchPage={fetchWheelPage}
      refreshKey={latestRoundId}
      emptyText="No spins yet — place your first bet to start."
    />
  );
}
