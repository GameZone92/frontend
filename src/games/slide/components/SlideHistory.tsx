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
import { slideRoundSnapshot } from '../fair';
import { useSlideStore, mapBetToSlideRound } from '../store/slideStore';
import type { SlideRound } from '../types';

const activePageRequests = new Map<number, Promise<HistoryPage<SlideRound> | null>>();

async function fetchSlidePage(pageIndex: number): Promise<HistoryPage<SlideRound> | null> {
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
        `/slide/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData?.success || !responseData?.data) return null;
      const rawData = responseData.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
        ? rawData
        : [];
      const rounds = items.map(mapBetToSlideRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useSlideStore.getState();
        if (state.history.length === 0) {
          useSlideStore.setState({ history: rounds });
        }
      }

      return {
        items: rounds,
        totalPages:
          rawData?.pagination?.totalPages ||
          responseData.pagination?.totalPages ||
          1,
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

const toneOf = (r: SlideRound): GameTagTone => {
  if (r.outcome === 'loss') return 'loss';
  if (r.rolled >= 100) return 'gold';
  if (r.rolled >= 10) return 'accent';
  return 'win';
};

const describe = (r: SlideRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · Rolled ${r.rolled.toFixed(
        2,
      )}x ≥ target ${r.target.toFixed(2)}x → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · Rolled ${r.rolled.toFixed(
        2,
      )}x missed target ${r.target.toFixed(2)}x`;

const COLUMNS: HistoryColumn<SlideRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => (
      <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'rolled',
    header: 'Outcome',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.rolled)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  {
    key: 'target',
    header: 'Target',
    render: (r) => `≥ ${r.target.toFixed(2)}x`,
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">
          +${formatMoney(r.payout)}
        </span>
      ) : (
        <span className="font-bold text-(--g-danger)">
          −${formatMoney(r.bet)}
        </span>
      ),
  },
  fairVerifyColumn(slideRoundSnapshot),
];

export function SlideRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useSlideStore((s) => s.demoHistory);
  const history = useSlideStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.rolled),
        tone: toneOf(r),
        title: describe(r),
      }))}
    />
  );
}

export function SlideHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useSlideStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.rolled), 0)}
    />
  );
}

export function SlideHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useSlideStore((s) => s.history[0]?.id);
  const demoHistory = useSlideStore((s) => s.demoHistory);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No rounds played in this demo session yet."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchSlidePage}
      refreshKey={latestRoundId}
      emptyText="No rounds played yet."
    />
  );
}
