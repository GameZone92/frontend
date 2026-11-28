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
import { limboRoundSnapshot } from '../fair';
import { useLimboStore, mapBetToLimboRound } from '../store/limboStore';
import { multiplierTone } from '../utils/limbo';
import type { LimboRound } from '../types';

const activePageRequests = new Map<number, Promise<HistoryPage<LimboRound> | null>>();

async function fetchLimboPage(pageIndex: number): Promise<HistoryPage<LimboRound> | null> {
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
        `/limbo/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData?.success || !responseData?.data) return null;
      const rawData = responseData.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
          ? rawData
          : [];
      const rounds = items.map(mapBetToLimboRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useLimboStore.getState();
        if (state.history.length === 0) {
          useLimboStore.setState({ history: rounds });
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

/** Chip tone: losses muted, wins green, huge wins gold. */
const toneOf = (r: LimboRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : multiplierTone(r.rolled) === 'mega' ? 'gold' : 'win';

const describe = (r: LimboRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · Rolled ${r.rolled.toFixed(2)}x ≥ target ${r.target.toFixed(2)}x → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · Rolled ${r.rolled.toFixed(2)}x missed target ${r.target.toFixed(2)}x`;

const COLUMNS: HistoryColumn<LimboRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'rolled',
    header: 'Rolled',
    render: (r) => (
      <GameTag variant="result-text" tone={toneOf(r)}>
        {formatMultiplier(r.rolled)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'target', header: 'Target', render: (r) => `≥ ${r.target.toFixed(2)}x` },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-(--g-success)">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="font-bold text-(--g-danger)">−${formatMoney(r.bet)}</span>
      ),
  },
  fairVerifyColumn(limboRoundSnapshot),
];

/** Latest rolls, top-right of the stage. */
export function LimboRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useLimboStore((s) => s.demoHistory);
  const history = useLimboStore((s) => s.history);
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

/** Win rate and best roll next to the history tabs. */
export function LimboHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useLimboStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.rolled), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function LimboHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useLimboStore((s) => s.history[0]?.id);
  const demoHistory = useLimboStore((s) => s.demoHistory);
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
      fetchPage={fetchLimboPage}
      refreshKey={latestRoundId}
      emptyText="No rolls yet — place your first bet to start."
    />
  );
}
