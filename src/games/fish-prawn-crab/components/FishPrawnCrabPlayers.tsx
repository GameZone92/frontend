import { useState } from 'react';
import { GameButton, GameParagraph, cn, formatMoney, getPlatform } from '../../core';
import { useFishPrawnCrabStore } from '../store/fishPrawnCrabStore';
import type { FishPrawnCrabTableBet } from '../types';
import { betLabel, betMultiplier, betOf, stakedBets } from '../utils/fishPrawnCrab';
import { BetGlyph } from './SymbolIcon';

/** Rows shown before "Show More". */
const PAGE = 8;

/** Three dice outlines, for the empty list. */
function EmptyArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 96"
      className="h-24 w-30 text-(--g-muted)/50"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.500"
      strokeLinejoin="round"
    >
      <rect x="14" y="42" width="36" height="36" rx="8" transform="rotate(-12 32 60)" />
      <rect x="70" y="42" width="36" height="36" rx="8" transform="rotate(12 88 60)" />
      <rect x="42" y="18" width="36" height="36" rx="8" className="fill-(--g-surface)" />
      <circle cx="60" cy="36" r="3.500" fill="currentColor" stroke="none" />
      <circle cx="26" cy="54" r="3" fill="currentColor" stroke="none" />
      <circle cx="38" cy="66" r="3" fill="currentColor" stroke="none" />
      <circle cx="94" cy="54" r="3" fill="currentColor" stroke="none" />
      <circle cx="82" cy="66" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The round's bets on the board, beside the frame. */
export function FishPrawnCrabPlayers() {
  const bets = useFishPrawnCrabStore((s) => s.bets);
  const phase = useFishPrawnCrabStore((s) => s.phase);
  const dice = useFishPrawnCrabStore((s) => s.dice);
  const [expanded, setExpanded] = useState(false);

  const player = getPlatform().session.getUserName?.() ?? 'You';
  const rows: FishPrawnCrabTableBet[] = stakedBets(bets).map(({ bet, stake }) => ({
    id: bet.key,
    player,
    key: bet.key,
    amount: stake,
  }));
  const players = new Set(rows.map((r) => r.player)).size;
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const shown = expanded ? rows : rows.slice(0, PAGE);

  return (
    <aside className="g-plate flex min-h-60 min-w-0 flex-col gap-1 rounded-(--g-radius-lg) bg-(--g-surface) p-2.5 frame-wide:min-h-90">
      <div className="flex h-10 items-center justify-between gap-3 rounded-(--g-radius) bg-(--g-bg)/60 px-3">
        <span className="flex items-center gap-2 text-(length:--g-text-sm) font-bold text-(--g-fg) [line-height:var(--tw-leading,var(--g-lh-sm))]">
          <span className="size-2 rounded-full bg-(--g-accent) shadow-[0_0_0_3px_color-mix(in_oklab,var(--g-accent)_25%,transparent)]" />
          {players} {players === 1 ? 'Player' : 'Players'}
        </span>
        <span className="text-(length:--g-text-sm) font-bold text-(--g-fg) tabular-nums">${formatMoney(total)}</span>
      </div>

      <div className="grid grid-cols-[1.1fr_1fr_0.9fr] gap-2 px-3 py-2.5 text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
        <span>Player</span>
        <span>Select</span>
        <span className="text-right">Amount</span>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
          <EmptyArt />
          <GameParagraph variant="hint">No bets on the board yet.</GameParagraph>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-1">
          {shown.map((r) => {
            const bet = betOf(r.key);
            const mult = phase === 'result' ? betMultiplier(bet, dice) : null;
            return (
              <li
                key={r.id}
                className="grid h-10 grid-cols-[1.1fr_1fr_0.9fr] items-center gap-2 rounded-(--g-radius) bg-(--g-surface-2)/70 px-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--g-accent) text-(length:--g-text-2xs) font-bold text-(--g-primary-fg) uppercase">
                    {r.player.slice(0, 1)}
                  </span>
                  <span className="truncate font-semibold text-(--g-fg)">{r.player}</span>
                </span>
                <span className="min-w-0 truncate" title={betLabel(bet)}>
                  <BetGlyph bet={bet} />
                </span>
                <span
                  className={cn(
                    'text-right font-bold tabular-nums',
                    mult === null ? 'text-(--g-fg)' : mult > 0 ? 'text-(--g-success)' : 'text-(--g-danger)',
                  )}
                >
                  {mult !== null && mult > 0 ? `+$${formatMoney(r.amount * mult)}` : `$${formatMoney(r.amount)}`}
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
