import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameParagraph, PlayingCardFace, cn } from '../../core';
import { useHiloStore } from '../store/hiloStore';
import type { HiloDraw, HiloDrawKind } from '../types';
import { rankLabel } from '../utils/hilo';

const KIND_STATE = {
  start: 'none',
  win: 'win',
  loss: 'loss',
  skip: 'dim',
} as const satisfies Record<HiloDrawKind, string>;

const KIND_BADGE: Record<HiloDrawKind, { label: string; className: string } | null> = {
  start: null,
  win: { label: '+', className: 'bg-(--g-success) text-(--g-success-fg)' },
  loss: { label: '×', className: 'bg-(--g-danger) text-(--g-primary-fg)' },
  skip: { label: '↻', className: 'bg-(--g-surface-3) text-(--g-fg)' },
};

function TrailMiniCard({ entry }: { entry: HiloDraw }) {
  const badge = KIND_BADGE[entry.kind];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 36, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="relative shrink-0"
    >
      <PlayingCardFace
        size="xs"
        rank={rankLabel(entry.card.rank)}
        suit={entry.card.suit}
        state={KIND_STATE[entry.kind]}
      />
      {badge ? (
        <span
          className={cn(
            'absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full text-(length:--g-text-2xs) font-bold leading-none ring-2 ring-(--g-stage)',
            badge.className,
          )}
        >
          {badge.label}
        </span>
      ) : null}
    </motion.div>
  );
}

/** Cards drawn this round, as a strip along the bottom of the stage. */
export function HiloRunTrail({ className }: { className?: string }) {
  const status = useHiloStore((s) => s.status);
  const roundDraws = useHiloStore((s) => s.roundDraws);

  const wins = roundDraws.filter((d) => d.kind === 'win').length;
  const skips = roundDraws.filter((d) => d.kind === 'skip').length;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
  }, [roundDraws.length]);

  return (
    <div
      className={cn(
        'flex w-full flex-col gap-2 rounded-(--g-radius-lg) border border-(--g-fg)/6 bg-[color-mix(in_oklab,var(--g-bg)_25%,transparent)] px-3 py-2.5 shadow-[inset_0_3px_10px_oklch(0_0_0/calc(0.45*var(--g-shadow,1))),0_1px_0_oklch(1_1_1/calc(0.06*var(--g-light,1)))]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
        <span className="font-bold uppercase tracking-[0.06em]">Run trail</span>
        <span className="flex items-center gap-3">
          <span>
            Wins{' '}
            <span className="text-(--g-success)">{roundDraws.length > 0 ? wins : '—'}</span>
          </span>
          {skips > 0 ? (
            <span>
              Skips <span className="text-(--g-fg)">{skips}</span>
            </span>
          ) : null}
        </span>
      </div>
      {roundDraws.length === 0 ? (
        <GameParagraph variant="caption" className="flex h-[66px] items-center justify-center">
          {status === 'playing'
            ? 'Pick a side to start your trail.'
            : 'Place a bet to start your trail.'}
        </GameParagraph>
      ) : (
        <div
          ref={scrollRef}
          className="flex items-start gap-2 overflow-x-auto overflow-y-hidden pt-2 pb-3 pr-1.5 pl-1 [scrollbar-color:var(--g-border)_transparent] [scrollbar-width:thin]"
        >
          <AnimatePresence initial={false}>
            {roundDraws.map((entry) => (
              <TrailMiniCard key={entry.id} entry={entry} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
