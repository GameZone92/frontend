import {
  GameTag,
  HistorySummary,
  cn,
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
import { hashDiceRoundSnapshot } from '../fair';
import { AnimatePresence, motion } from 'framer-motion';
import { useHashDiceStore } from '../store/hashDiceStore';
import type { HashDiceRound } from '../types';
import { mapBackendRoundToHashDiceRound, mapRoundToRecentRoll } from '../utils/hashdice';

const RECENT_MAX_SM = 6;
const RECENT_MAX_XS = 4;

export function HashDiceRecent() {
  const isDemo = useIsDemoSession();
  const recentRolls = useHashDiceStore((s) => s.recentRolls);
  const history = useHashDiceStore((s) => s.history);
  const demoRecentRolls = useHashDiceStore((s) => s.demoRecentRolls);
  const demoHistory = useHashDiceStore((s) => s.demoHistory);
  const setSelectedBetSlip = useHashDiceStore((s) => s.setSelectedBetSlip);

  const recent = isDemo ? demoRecentRolls : recentRolls;
  const hist = isDemo ? demoHistory : history;
  const items = (recent && recent.length > 0 ? recent : (hist || []).map(mapRoundToRecentRoll)).slice(0, 8);

  if (items.length === 0) return null;

  return (
    // Newest chip is on the left, so any overflow is clipped on the right (oldest)
    // rather than off the left edge, where it could neither be seen nor scrolled to.
    <div className="flex items-center gap-1.5 frame-sm:gap-2 overflow-hidden py-1 max-w-full select-none">
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((r, i) => (
          <motion.button
            key={r.id}
            layout
            initial={{ opacity: 0, scale: 1, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            type="button"
            onClick={() => setSelectedBetSlip(r)}
            className={cn(
              'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap tabular-nums rounded-[6px] px-1.5 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold frame-sm:px-2 frame-sm:py-1.5 frame-sm:text-(length:--g-text-xs)',
              r.won ? 'bg-(--g-success) text-(--g-success-fg)' : 'bg-(--g-surface-3) text-(--g-fg)/80',
              // 8 chips need a wide stage: 6 under 720px, 4 under 592px.
              i >= RECENT_MAX_SM && 'frame-max-md:hidden',
              i >= RECENT_MAX_XS && 'frame-max-sm:hidden',
            )}
            title="Click to view Bet Slip"
          >
            {r.won ? `${r.multiplier.toFixed(2)}x` : '0.00x'}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function HashDiceHistorySummary() {
  const isDemo = useIsDemoSession();
  const history = useHashDiceStore((s) => (isDemo ? s.demoHistory : s.history));
  return (
    <HistorySummary
      rounds={history.length}
      wins={history.filter((r) => r.outcome === 'win').length}
      best={history.reduce((m, r) => Math.max(m, r.multiplier), 0)}
    />
  );
}

const COLUMNS: HistoryColumn<HashDiceRound>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r) => <span className="text-(--g-muted)">{formatTime(r.timestamp)}</span>,
  },
  {
    key: 'result',
    header: 'Result',
    render: (r) => (
      <GameTag variant="result-text" tone={r.outcome === 'win' ? 'win' : 'loss'}>
        {r.outcome === 'win' ? formatMultiplier(r.multiplier) : '0.00x'}
      </GameTag>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    render: (r) => `$${formatMoney(r.bet)}`,
  },
  {
    key: 'roll',
    header: 'Roll',
    render: (r) => (
      <span className="font-mono font-bold">{r.rollFormatted}</span>
    ),
  },
  {
    key: 'target',
    header: 'Target',
    hideOnMobile: true,
    render: (r) => `${r.mode === 'under' ? '<' : '>'} ${r.target.toLocaleString()}`,
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r) =>
      r.outcome === 'win' ? (
        <span className="font-bold text-emerald-400">+${formatMoney(r.payout)}</span>
      ) : (
        <span className="text-(--g-muted)">$0.00</span>
      ),
  },
  {
    key: 'net',
    header: 'Net',
    align: 'right',
    render: (r) => {
      const net = r.payout - r.bet;
      if (net > 0) return <span className="font-bold text-emerald-400">+${formatMoney(net)}</span>;
      if (net < 0) return <span className="font-bold text-rose-400">−${formatMoney(-net)}</span>;
      return <span className="font-bold text-white/50">±${formatMoney(0)}</span>;
    },
  },
  fairVerifyColumn(hashDiceRoundSnapshot),
];

const activePageRequests = new Map<number, Promise<HistoryPage<HashDiceRound> | null>>();

async function fetchHashDicePage(pageIndex: number): Promise<HistoryPage<HashDiceRound> | null> {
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
        `/hashdice/history?page=${pageIndex + 1}&limit=10`,
      );
      const responseData = response.data;
      if (!responseData?.success || !responseData?.data) return null;
      const rawData = responseData.data;
      const items = Array.isArray(rawData?.items)
        ? rawData.items
        : Array.isArray(rawData)
          ? rawData
          : [];
      const rounds = items.map(mapBackendRoundToHashDiceRound);

      // On page 0, if store history or recentRolls is empty, populate them directly
      if (pageIndex === 0 && items.length > 0) {
        const state = useHashDiceStore.getState();
        const updates: Partial<{ history: HashDiceRound[]; recentRolls: any[] }> = {};
        if (state.history.length === 0) {
          updates.history = rounds;
        }
        if (state.recentRolls.length === 0) {
          updates.recentRolls = items.slice(0, 8).map(mapRoundToRecentRoll);
        }
        if (Object.keys(updates).length > 0) {
          useHashDiceStore.setState(updates);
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

export function HashDiceHistory() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const latestRoundId = useHashDiceStore((s) => s.history[0]?.id);
  const demoHistory = useHashDiceStore((s) => s.demoHistory);

  if (isDemo || !hasUser) {
    return (
      <RoundHistoryPanel
        columns={COLUMNS as any}
        getKey={(r) => r.id}
        rows={demoHistory}
        pageSize={10}
        emptyText="No demo rolls yet — place a demo bet to start."
      />
    );
  }

  return (
    <RoundHistoryPanel
      columns={COLUMNS as any}
      getKey={(r) => r.id}
      fetchPage={fetchHashDicePage}
      refreshKey={latestRoundId}
      emptyText="No rolls yet — place your first bet to start."
    />
  );
}

