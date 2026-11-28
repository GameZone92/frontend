import { useState } from 'react';
import { GameButton, GameParagraph, cn, formatMoney, getPlatform } from '../../core';
import { useTeenPattiStore } from '../store/teenPattiStore';
import type { TeenPattiBetKey, TeenPattiTableBet } from '../types';
import { BET_KEYS, zoneMultiplier } from '../utils/teenPatti';

/** Rows shown before "Show More". */
const PAGE = 8;

const ZONE_SHORT: Record<TeenPattiBetKey, string> = {
  playerA: 'Player A',
  playerB: 'Player B',
  pairPlusA: 'P+ A',
  pairPlusB: 'P+ B',
  sixCardBonus: '6 Cards',
};

/** Three fanned card outlines, for the empty list. */
function EmptyArt() {
  return (
    <svg aria-hidden viewBox="0 0 120 96" className="h-24 w-30 text-(--g-muted)/50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
      <rect x="22" y="22" width="40" height="58" rx="6" transform="rotate(-16 42 51)" />
      <rect x="58" y="22" width="40" height="58" rx="6" transform="rotate(16 78 51)" />
      <rect x="40" y="14" width="40" height="58" rx="6" className="fill-(--g-surface)" />
      <path d="M60 33 l7 10 -7 10 -7 -10 Z" />
      <path d="M100 10 v8 M96 14 h8 M16 70 v6 M13 73 h6" strokeLinecap="round" />
    </svg>
  );
}

/** The round's bets on the table, beside the frame. */
export function TeenPattiPlayers() {
  const bets = useTeenPattiStore((s) => s.bets);
  const phase = useTeenPattiStore((s) => s.phase);
  const outcome = useTeenPattiStore((s) => s.outcome);
  const [expanded, setExpanded] = useState(false);

  const player = getPlatform().session.getUserName?.() ?? 'You';
  const rows: TeenPattiTableBet[] = BET_KEYS.filter((k) => bets[k] > 0).map((k) => ({
    id: k,
    player,
    key: k,
    amount: bets[k],
  }));
  const players = new Set(rows.map((r) => r.player)).size;
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const shown = expanded ? rows : rows.slice(0, PAGE);

  return (
    <aside className="g-plate flex min-h-60 min-w-0 flex-col frame-wide:min-h-90 gap-1 rounded-(--g-radius-lg) bg-(--g-surface) p-2.5">
      <div className="flex h-10 items-center justify-between gap-3 rounded-(--g-radius) bg-(--g-bg)/60 px-3">
        <span className="flex items-center gap-2 text-(length:--g-text-sm) font-bold text-(--g-fg) [line-height:var(--tw-leading,var(--g-lh-sm))]">
          <span className="size-2 rounded-full bg-(--g-accent) shadow-[0_0_0_3px_color-mix(in_oklab,var(--g-accent)_25%,transparent)]" />
          {players} {players === 1 ? 'Player' : 'Players'}
        </span>
        <span className="text-(length:--g-text-sm) font-bold text-(--g-fg) tabular-nums">${formatMoney(total)}</span>
      </div>

      <div className="grid grid-cols-[1.3fr_1fr_0.9fr] gap-2 px-3 py-2.5 text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
        <span>Player</span>
        <span>Select</span>
        <span className="text-right">Amount</span>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
          <EmptyArt />
          <GameParagraph variant="hint">Stay tuned—something&apos;s coming!</GameParagraph>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-1">
          {shown.map((r) => {
            const mult = phase === 'result' && outcome ? zoneMultiplier(r.key, outcome) : null;
            return (
              <li
                key={r.id}
                className="grid h-10 grid-cols-[1.3fr_1fr_0.9fr] items-center gap-2 rounded-(--g-radius) bg-(--g-surface-2)/70 px-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
              >
                <span className="truncate font-semibold text-(--g-fg)">{r.player}</span>
                <span className="truncate text-(--g-muted)">{ZONE_SHORT[r.key]}</span>
                <span
                  className={cn(
                    'text-right font-bold tabular-nums',
                    mult === null ? 'text-(--g-fg)' : mult > 1 ? 'text-(--g-success)' : mult === 1 ? 'text-(--g-muted)' : 'text-(--g-danger)',
                  )}
                >
                  {mult !== null && mult > 1 ? `+$${formatMoney(r.amount * mult)}` : `$${formatMoney(r.amount)}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {rows.length > PAGE ? (
        <GameButton variant="secondary" size="sm" className="mx-auto mt-2" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show Less' : 'Show More'}
        </GameButton>
      ) : null}
    </aside>
  );
}
