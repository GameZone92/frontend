import { Suspense, useState, type ReactNode } from 'react';

import { cn } from '../lib/cn';
import { getPlatform } from '../platform';
import { formatMultiplier } from '../utils/format';
import { GameTabs } from '../ui/GameTabs';

export interface InfoTab {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

export interface GameInfoTabsProps {
  tabs: ReadonlyArray<InfoTab>;
  /** Right side of the tab bar (e.g. `<HistorySummary>`). */
  aside?: ReactNode;
  className?: string;
  value?: string;
  onChange?: (id: string) => void;
  /**
   * Add the platform's "All Bets" tab (the player's rounds across every game) after "My Bets".
   * Default true; it only appears when the host supplies `ui.AllBets`.
   */
  allBets?: boolean;
}

const ALL_BETS_TAB_ID = 'all-bets';

/** The host's All Bets panel, or null when it supplies none (or in tests with no platform). */
function hostAllBets() {
  try {
    return getPlatform().ui.AllBets ?? null;
  } catch {
    return null;
  }
}

/** `tabs` with All Bets slotted in right after My Bets (id `history`), or second if none. */
function withAllBets(tabs: ReadonlyArray<InfoTab>): ReadonlyArray<InfoTab> {
  const AllBets = hostAllBets();
  if (!AllBets || tabs.some((t) => t.id === ALL_BETS_TAB_ID)) return tabs;
  const tab: InfoTab = {
    id: ALL_BETS_TAB_ID,
    label: 'All Bets',
    content: (
      <Suspense fallback={<div className="h-40" />}>
        <AllBets />
      </Suspense>
    ),
  };
  const at = tabs.findIndex((t) => t.id === 'history');
  const index = at === -1 ? Math.min(1, tabs.length) : at + 1;
  return [...tabs.slice(0, index), tab, ...tabs.slice(index)];
}

/** Tabbed panel under the frame: My Bets · All Bets · Stats · (game-specific). */
export function GameInfoTabs({
  tabs: ownTabs,
  aside,
  className,
  value,
  onChange,
  allBets = true,
}: GameInfoTabsProps) {
  const tabs = allBets ? withAllBets(ownTabs) : ownTabs;
  const [internalActive, setInternalActive] = useState(tabs[0]?.id ?? '');
  const active = value !== undefined ? value : internalActive;

  const handleTabChange = (id: string) => {
    if (value === undefined) {
      setInternalActive(id);
    }
    onChange?.(id);
  };

  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div
      className={cn(
        'g-plate rounded-(--g-radius-lg) bg-(--g-surface)',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-(--g-border) px-4">
        <GameTabs
          variant="underline"
          tabs={tabs.map(({ id, label }) => ({ id, label }))}
          value={current?.id ?? ''}
          onChange={handleTabChange}
        />
        {aside ? <div className="py-2">{aside}</div> : null}
      </div>
      <div role="tabpanel" className="p-3 frame-sm:p-4">
        {current?.content}
      </div>
    </div>
  );
}

export interface HistorySummaryProps {
  rounds: number;
  wins: number;
  /** Best multiplier (0 hides it). */
  best: number;
}

/** "Win 60% · Best 3.20x" next to the tabs. */
export function HistorySummary({ rounds, wins, best }: HistorySummaryProps) {
  const winRate = rounds > 0 ? Math.round((wins / rounds) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
      <span>
        Win <span className="text-(--g-fg)">{rounds > 0 ? `${winRate}%` : '—'}</span>
      </span>
      <span>
        Best <span className="text-(--g-gold)">{best > 0 ? formatMultiplier(best) : '—'}</span>
      </span>
    </div>
  );
}
