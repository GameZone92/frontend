import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cva } from 'class-variance-authority';

import { cn } from '../lib/cn';
import { GameHeading } from '../ui/GameHeading';
import { GameTag } from '../ui/GameTag';

export type StatTone = 'default' | 'success' | 'gold' | 'info' | 'danger' | 'accent' | 'muted' | 'pink';

const statValueVariants = cva(
  'font-(family-name:--g-font-heading) text-(length:--g-text-2xl) font-bold tabular-nums leading-none frame-sm:text-(length:--g-text-2xl)',
  {
    variants: {
      tone: {
        default: 'text-(--g-fg)',
        success: 'text-(--g-success)',
        gold: 'text-(--g-gold)',
        info: 'text-(--g-info)',
        danger: 'text-(--g-danger)',
        accent: 'text-(--g-violet)',
        muted: 'text-(--g-muted)',
        pink: 'text-(--g-pink)',
      },
    },
    defaultVariants: { tone: 'default' },
  },
);

export interface StatTileProps {
  label: ReactNode;
  value: string;
  tone?: StatTone;
  hint?: ReactNode;
  className?: string;
}

/** One stat: label, animated value, hint. */
export function StatTile({ label, value, tone, hint, className }: StatTileProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col items-start gap-2 rounded-(--g-radius) bg-(--g-surface-2) p-3 frame-sm:p-4',
        className,
      )}
    >
      <GameHeading as="span" variant="eyebrow">
        {label}
      </GameHeading>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -6, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={statValueVariants({ tone })}
        >
          {value}
        </motion.span>
      </AnimatePresence>
      <span className="min-h-4 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted)">{hint ?? ' '}</span>
    </div>
  );
}

export interface StatsPanelProps {
  /** Shows a Live / Idle indicator (omit to hide it). */
  live?: boolean;
  /** Grid columns on wide screens (default 4; always 2 on mobile). */
  columns?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}

const COLS: Record<NonNullable<StatsPanelProps['columns']>, string> = {
  2: 'frame-sm:grid-cols-2',
  3: 'frame-sm:grid-cols-3',
  4: 'frame-sm:grid-cols-4',
};

/** Grid of `StatTile`s (the "Stats" tab under the frame). */
export function StatsPanel({ live, columns = 4, children, className }: StatsPanelProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {live !== undefined ? (
        <div className="flex justify-end">
          <GameTag variant="live" tone={live ? 'info' : 'neutral'}>
            {live ? 'Live' : 'Idle'}
          </GameTag>
        </div>
      ) : null}
      <div className={cn('grid grid-cols-2 gap-2 frame-sm:gap-3', COLS[columns])}>{children}</div>
    </div>
  );
}
