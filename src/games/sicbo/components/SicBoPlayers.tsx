import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GameButton, GameParagraph, cn, formatMoney, getPlatform } from '../../core';
import { useSicBoStore } from '../store/sicboStore';
import type { SicBoTablePlayer } from '../types';
import { betLabel, betShortLabel, stakedBets } from '../utils/sicbo';

/** Rows shown before "Show More". */
const PAGE = 8;

/** Each name gets its own avatar hue. */
function hueOf(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

/** Three dice outlines, for the empty table. */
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

function CrownIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 text-(--g-gold)" fill="currentColor">
      <path d="M1.5 4.5 5 7.5 8 2.5l3 5 3.5-3-1.3 8H2.8z" />
      <rect x="2.8" y="13" width="10.4" height="1.6" rx="0.6" />
    </svg>
  );
}

/** A player's result: what they won on top of their stake, or what they lost. */
function Profit({ player }: { player: SicBoTablePlayer }) {
  if (player.payout === null) {
    return <span className="text-(--g-fg)">${formatMoney(player.totalStake)}</span>;
  }
  const net = player.payout - player.totalStake;
  if (net > 0) return <span className="text-(--g-success)">+${formatMoney(net)}</span>;
  if (net < 0) return <span className="text-(--g-danger)">−${formatMoney(-net)}</span>;
  return <span className="text-(--g-muted)">±${formatMoney(0)}</span>;
}

/** Everyone's bets this round, beside the frame: the player first, then the table. */
export function SicBoPlayers() {
  const bets = useSicBoStore((s) => s.bets);
  const totalStake = useSicBoStore((s) => s.totalStake);
  const table = useSicBoStore((s) => s.table);
  const phase = useSicBoStore((s) => s.phase);
  const lastResult = useSicBoStore((s) => s.lastResult);
  const topWinner = useSicBoStore((s) => s.topWinner);
  const [expanded, setExpanded] = useState(false);

  const settled = phase === 'result';
  const you = getPlatform().session.getUserName?.() || 'You';

  const rows = useMemo<SicBoTablePlayer[]>(() => {
    const own: SicBoTablePlayer[] =
      totalStake > 0
        ? [
            {
              id: 'you',
              name: you,
              isYou: true,
              bets,
              totalStake,
              payout: settled && lastResult ? lastResult.payout : null,
            },
          ]
        : [];
    // Newest first while the bets come in; biggest winners first once the round has settled.
    const others = settled
      ? [...table].sort((a, b) => (b.payout ?? 0) - b.totalStake - ((a.payout ?? 0) - a.totalStake))
      : [...table].reverse();
    return [...own, ...others];
  }, [bets, totalStake, table, settled, lastResult, you]);

  const total = rows.reduce((sum, r) => sum + r.totalStake, 0);
  const shown = expanded ? rows : rows.slice(0, PAGE);

  return (
    <aside className="g-plate flex min-h-60 min-w-0 flex-col gap-1 rounded-(--g-radius-lg) bg-(--g-surface) p-2.5 frame-wide:min-h-90">
      <div className="flex h-10 items-center justify-between gap-3 rounded-(--g-radius) bg-(--g-bg)/60 px-3">
        {settled && topWinner ? (
          <>
            <span className="flex min-w-0 items-center gap-2 text-(length:--g-text-sm) font-bold text-(--g-fg)">
              <CrownIcon />
              <span className="truncate">
                {topWinner.isYou ? 'You took it all!' : `${topWinner.name} took it all!`}
              </span>
            </span>
            <span className="shrink-0 text-(length:--g-text-sm) font-bold text-(--g-gold) tabular-nums">
              +${formatMoney(topWinner.profit)}
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-2 text-(length:--g-text-sm) font-bold text-(--g-fg)">
              <span className="size-2 rounded-full bg-(--g-success) shadow-[0_0_0_3px_color-mix(in_oklab,var(--g-success)_25%,transparent)]" />
              {rows.length} {rows.length === 1 ? 'Player' : 'Players'}
            </span>
            <span className="text-(length:--g-text-sm) font-bold text-(--g-fg) tabular-nums">${formatMoney(total)}</span>
          </>
        )}
      </div>

      <div className="grid grid-cols-[1.15fr_1fr_0.85fr] gap-2 px-3 py-2.5 text-(length:--g-text-xs) font-semibold text-(--g-muted)">
        <span>Player</span>
        <span>Select</span>
        <span className="text-right">{settled ? 'Profit' : 'Bet'}</span>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
          <EmptyArt />
          <GameParagraph variant="hint">No bets on the table yet.</GameParagraph>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-1">
          {shown.map((r) => {
            const staked = stakedBets(r.bets);
            return (
              <motion.li
                key={r.id}
                layout="position"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  'grid h-10 grid-cols-[1.15fr_1fr_0.85fr] items-center gap-2 rounded-(--g-radius) px-3 text-(length:--g-text-xs)',
                  r.isYou
                    ? 'bg-(--g-accent)/12 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--g-accent)_45%,transparent)]'
                    : 'bg-(--g-surface-2)/70',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="grid size-6 shrink-0 place-items-center rounded-full text-(length:--g-text-2xs) font-bold text-white uppercase"
                    style={{ background: r.isYou ? 'var(--g-accent)' : `oklch(0.58 0.14 ${hueOf(r.name)})` }}
                  >
                    {r.name.slice(0, 1)}
                  </span>
                  <span className="truncate font-semibold text-(--g-fg)">{r.name}</span>
                </span>
                <span
                  className="min-w-0 truncate font-semibold text-(--g-fg)/85"
                  title={staked.map(({ bet, stake }) => `${betLabel(bet)} $${formatMoney(stake)}`).join(' · ')}
                >
                  {staked.map(({ bet }) => betShortLabel(bet)).join(', ')}
                </span>
                <span className="text-right font-bold tabular-nums">
                  <Profit player={r} />
                </span>
              </motion.li>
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
