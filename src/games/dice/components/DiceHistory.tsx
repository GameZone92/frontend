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
  type HistoryColumn,
  type HistoryPage,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { diceRoundSnapshot } from '../fair';
import { useDiceStore, mapBetToDiceRound } from '../store/diceStore';
import type { DiceRound } from '../types';

let activePageRequest: Promise<HistoryPage<DiceRound> | null> | null = null;

async function fetchDicePage(pageIndex: number): Promise<HistoryPage<DiceRound> | null> {
  if (isDemoSession() || !getPlatform().session.hasUser()) {
    return null;
  }

  if (activePageRequest) {
    return activePageRequest;
  }

  activePageRequest = (async () => {
    try {
      const response = await getPlatform().api.get(
        `/dice/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData || !responseData.success) return null;
      const rawData = responseData.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
          ? rawData
          : [];
      const rounds = items.map(mapBetToDiceRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useDiceStore.getState();
        if (state.history.length === 0) {
          useDiceStore.setState({ history: rounds });
        }
      }

      return {
        items: rounds,
        totalPages: rawData?.pagination?.totalPages || responseData.pagination?.totalPages || 1,
      };
    } catch {
      return null;
    } finally {
      activePageRequest = null;
    }
  })();

  return activePageRequest;
}

const describe = (r: DiceRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · Roll ${r.roll.toFixed(2)} ${r.mode} ${r.target.toFixed(2)} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · Roll ${r.roll.toFixed(2)} missed ${r.mode} ${r.target.toFixed(2)}`;

const COLUMNS: HistoryColumn<DiceRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'result',
    header: 'Result',
    render: (r) => (
      <GameTag variant="result-text" tone={r.outcome === 'win' ? 'win' : 'loss'}>
        {r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x'}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'roll', header: 'Roll', render: (r) => r.roll.toFixed(2) },
  {
    key: 'target',
    header: 'Target',
    hideOnMobile: true,
    render: (r) => `${r.mode === 'under' ? '<' : '>'} ${r.target.toFixed(2)}`,
  },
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
  fairVerifyColumn(diceRoundSnapshot),
];

/** Latest rolls, top-right of the stage. */
export function DiceRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useDiceStore((s) => s.demoHistory);
  const history = useDiceStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x',
        tone: r.outcome === 'win' ? 'win' : 'loss',
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function DiceHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useDiceStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function DiceHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const history = useDiceStore((s) => s.history);
  const demoHistory = useDiceStore((s) => s.demoHistory);
  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo rolls yet — place a demo bet to start."
      />
    );
  }
  return (
    <RoundHistoryPanel
      columns={COLUMNS}
      getKey={(r) => r.id}
      fetchPage={fetchDicePage}
      refreshKey={history[0]?.id}
      emptyText="No rolls yet — place your first bet to start."
    />
  );
}
