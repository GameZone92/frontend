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
import { hiloRoundSnapshot } from '../fair';
import { useHiloStore } from '../store/hiloStore';
import type { HiloDrawKind, HiloFairDraw, HiloRound, HiloSuit } from '../types';
import { multiplierTone } from '../utils/hilo';

const MULT_TONE: Record<ReturnType<typeof multiplierTone>, GameTagTone> = {
  low: 'neutral',
  mid: 'neutral',
  high: 'win',
  mega: 'gold',
};

const roundTone = (r: HiloRound): GameTagTone =>
  r.outcome === 'loss' ? 'loss' : MULT_TONE[multiplierTone(r.multiplier)];

const describe = (r: HiloRound) =>
  r.outcome === 'win'
    ? `Bet $${formatMoney(r.bet)} · ${r.steps} step${r.steps === 1 ? '' : 's'} → +$${formatMoney(r.payout)}`
    : `Bet $${formatMoney(r.bet)} · busted after ${r.steps} step${r.steps === 1 ? '' : 's'}`;

const mapApiRecordToHiloRound = (record: any): HiloRound => {
  const outcome: 'win' | 'loss' = record.status === 'CASHED_OUT' ? 'win' : 'loss';
  const steps = Number(record.wins) || 0;

  // Build reconstructed trail draws if available
  const trail: any[] = record.trail || [];
  const draws: HiloFairDraw[] = trail.map((item) => {
    const cardVal = item.card?.value != null ? Number(item.card.value) : 2;
    const suit = (item.card?.suit || 'spades').toLowerCase() as HiloSuit;
    const kind = (item.result || 'start').toLowerCase() as HiloDrawKind;
    const pick = item.action ? (String(item.action).toLowerCase() === 'higher' ? 'higher' : String(item.action).toLowerCase() === 'lower' ? 'lower' : undefined) : undefined;
    return {
      rank: cardVal,
      suit,
      kind,
      pick,
    };
  });

  return {
    id: record.id,
    bet: Number(record.bet_amount) || 0,
    steps,
    multiplier: outcome === 'win' ? Number(record.multiplier) || 1 : 0,
    outcome,
    payout: Number(record.payout_amount) || 0,
    timestamp: new Date(record.ended_at || record.created_at || Date.now()).getTime(),
    draws: draws.length > 0 ? draws : undefined,
    serverSeed: record.server_seed ?? null,
    serverSeedHash: record.server_seed_hash ?? undefined,
    clientSeed: record.client_seed ?? undefined,
    nonce: record.nonce != null ? Number(record.nonce) : undefined,
  };
};

const activePageRequests = new Map<number, Promise<HistoryPage<HiloRound> | null>>();

async function fetchHiloPage(pageIndex: number): Promise<HistoryPage<HiloRound> | null> {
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
        `/hilo/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData || !responseData.data) return null;
      const rawItems = Array.isArray(responseData.data)
        ? responseData.data
        : Array.isArray(responseData.items)
          ? responseData.items
          : Array.isArray(responseData.data?.items)
            ? responseData.data.items
            : Array.isArray(responseData.data?.data)
              ? responseData.data.data
              : [];

      const totalPages =
        responseData.pagination?.totalPages ||
        responseData.data?.pagination?.totalPages ||
        Math.ceil((responseData.total_count ?? responseData.data?.total_count ?? rawItems.length) / 10) ||
        1;

      const rounds = rawItems.map(mapApiRecordToHiloRound);

      if (pageIndex === 0 && rounds.length > 0) {
        const state = useHiloStore.getState();
        if (state.history.length === 0) {
          useHiloStore.setState({ history: rounds });
        }
      }

      return {
        items: rounds,
        totalPages,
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

const COLUMNS: HistoryColumn<HiloRound>[] = [
  { key: 'time', header: 'Time', render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span> },
  {
    key: 'mult',
    header: 'Mult',
    render: (r) => (
      <GameTag variant="result-text" tone={roundTone(r)}>
        {formatMultiplier(r.multiplier)}
      </GameTag>
    ),
  },
  { key: 'bet', header: 'Bet', render: (r) => `$${formatMoney(r.bet)}` },
  { key: 'steps', header: 'Steps', render: (r) => r.steps },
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
  fairVerifyColumn(hiloRoundSnapshot),
];

/** Latest rounds, top-right of the stage. */
export function HiloRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useHiloStore((s) => s.demoHistory);
  const history = useHiloStore((s) => s.history);
  const activeHistory = isDemo ? demoHistory : history;
  return (
    <RecentResults
      items={activeHistory.map((r) => ({
        id: r.id,
        label: formatMultiplier(r.multiplier),
        tone: roundTone(r),
        title: describe(r),
      }))}
    />
  );
}

/** Win rate and best multiplier next to the history tabs. */
export function HiloHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useHiloStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

/** Round ledger: server-paged when signed in, local rounds in demo mode. */
export function HiloHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useHiloStore((s) => s.history[0]?.id);
  const demoHistory = useHiloStore((s) => s.demoHistory);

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
      fetchPage={fetchHiloPage}
      refreshKey={latestRoundId}
      emptyText="No rounds yet — place your first bet to start."
    />
  );
}
