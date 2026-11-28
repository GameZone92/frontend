import {
  GameTag,
  HistorySummary,
  RecentResults,
  RoundHistoryPanel,
  formatMoney,
  formatMultiplier,
  formatTime,
  type GameTagTone,
  type HistoryColumn,
  type RecentResult,
} from '../../core';
import { fairVerifyColumn } from '../../core/fair';
import { isDemoSession } from '../../core/platform';
import { stellarRushRoundSnapshot } from '../fair';
import { useStellarRushStore } from '../store/stellarRushStore';
import type { StellarRushRoundResult } from '../types';
import { DIFFICULTY_CONFIGS } from '../utils/stellarRush';

const toneFor = (r: StellarRushRoundResult): GameTagTone =>
  r.outcome === 'loss' || r.finalMultiplier === 0
    ? 'loss'
    : r.finalMultiplier >= 5
      ? 'gold'
      : 'win';

const COLUMNS: HistoryColumn<StellarRushRoundResult>[] = [
  {
    key: 'time',
    header: 'Time',
    render: (r: StellarRushRoundResult) => (
      <span className="font-mono text-xs text-white/50">{formatTime(r.timestamp)}</span>
    ),
  },
  {
    key: 'route',
    header: 'Route',
    render: (r: StellarRushRoundResult) => {
      const cfg = DIFFICULTY_CONFIGS[r.difficulty] || DIFFICULTY_CONFIGS.medium;
      return (
        <span
          className="font-mono text-xs uppercase px-1.5 py-0.5 rounded font-semibold inline-flex items-center"
          style={{
            color: cfg.color,
            backgroundColor: `${cfg.color}18`,
            border: `1px solid ${cfg.color}33`,
          }}
        >
          {r.difficulty}
        </span>
      );
    },
  },
  {
    key: 'reached',
    header: 'Reached',
    render: (r: StellarRushRoundResult) => (
      <span className="font-mono text-xs text-white/80">
        {r.outcome === 'loss' ? `Crashed @ P${r.crashedAtStep}` : `Planet ${r.stepsCompleted}`}
      </span>
    ),
  },
  {
    key: 'bet',
    header: 'Bet',
    render: (r: StellarRushRoundResult) => (
      <span className="font-mono text-xs text-white/70">${formatMoney(r.bet)}</span>
    ),
  },
  {
    key: 'multiplier',
    header: 'Multiplier',
    render: (r: StellarRushRoundResult) => (
      <GameTag tone={toneFor(r)}>
        {r.finalMultiplier > 0 ? formatMultiplier(r.finalMultiplier) : '0.00x'}
      </GameTag>
    ),
  },
  {
    key: 'payout',
    header: 'Payout',
    render: (r: StellarRushRoundResult) => (
      <span
        className={`font-mono text-xs font-bold ${
          r.payout > 0 ? 'text-emerald-400' : 'text-white/40'
        }`}
      >
        ${formatMoney(r.payout)}
      </span>
    ),
  },
  fairVerifyColumn(stellarRushRoundSnapshot),
];

export function StellarRushHistory() {
  const isDemo = isDemoSession();
  const realHistory = useStellarRushStore((s) => s.history);
  const demoHistory = useStellarRushStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return (
    <RoundHistoryPanel
      rows={history}
      columns={COLUMNS as any}
      getKey={(r: StellarRushRoundResult) => r.id}
    />
  );
}

export function StellarRushHistorySummary() {
  const isDemo = isDemoSession();
  const realHistory = useStellarRushStore((s) => s.history);
  const demoHistory = useStellarRushStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;
  const rounds = history.length;
  const wins = history.filter((r) => r.outcome === 'win' || r.payout > 0).length;
  const best = Math.max(0, ...history.map((r) => r.finalMultiplier));

  return <HistorySummary rounds={rounds} wins={wins} best={best} />;
}

export function StellarRushRecentResults() {
  const isDemo = isDemoSession();
  const realHistory = useStellarRushStore((s) => s.history);
  const demoHistory = useStellarRushStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  const items: RecentResult[] = history.slice(0, 6).map((r) => ({
    id: r.id,
    label: formatMultiplier(r.finalMultiplier),
    tone: toneFor(r),
  }));

  return <RecentResults items={items} />;
}

