import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

/**
 * Pills and chips inside the games: stage status, round-result chips, live
 * indicator, small badges.
 */
const gameTagVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-semibold tabular-nums leading-none',
  {
    variants: {
      variant: {
        /** Stage status pill (READY / ROLLING / WIN …). */
        status:
          'gap-1 rounded-full border border-(--g-border) bg-(--g-bg)/70 px-2.5 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold uppercase tracking-wide text-(--g-fg)/70 backdrop-blur frame-sm:gap-1.5 frame-sm:px-3 frame-sm:py-1.5 frame-sm:text-(length:--g-text-xs) frame-sm:tracking-wider',
        /** Recent-result chip. Colour from `tone`. */
        result: 'rounded-[6px] px-1.5 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold frame-sm:px-2 frame-sm:py-1.5 frame-sm:text-(length:--g-text-xs)',
        /** Round-result text inside a table row: no pill, size inherited from the cell. Colour from `tone`. */
        'result-text': 'font-semibold',
        /** "Live" / "Idle" indicator. */
        live: 'rounded-full px-2 py-1 text-(length:--g-text-2xs) font-semibold uppercase tracking-wider',
        /** Small informational badge. */
        badge:
          'rounded-[6px] bg-(--g-surface-3) px-2 py-1 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold uppercase tracking-wide text-(--g-fg)/80',
      },
      tone: {
        neutral: '',
        win: '',
        loss: '',
        gold: '',
        info: '',
        accent: '',
      },
    },
    compoundVariants: [
      { variant: 'result', tone: 'neutral', className: 'bg-(--g-surface-3) text-(--g-fg)/80' },
      { variant: 'result', tone: 'win', className: 'bg-(--g-success) text-(--g-success-fg)' },
      { variant: 'result', tone: 'loss', className: 'bg-(--g-surface-3) text-(--g-muted)' },
      { variant: 'result', tone: 'gold', className: 'bg-(--g-gold) text-(--g-gold-fg)' },
      { variant: 'result', tone: 'info', className: 'bg-(--g-info)/20 text-(--g-info)' },
      { variant: 'result', tone: 'accent', className: 'bg-(--g-accent) text-(--g-primary-fg)' },
      { variant: 'result-text', tone: 'neutral', className: 'text-(--g-fg)/80' },
      { variant: 'result-text', tone: 'win', className: 'text-(--g-success)' },
      { variant: 'result-text', tone: 'loss', className: 'text-(--g-muted)' },
      { variant: 'result-text', tone: 'gold', className: 'text-(--g-gold)' },
      { variant: 'result-text', tone: 'info', className: 'text-(--g-info)' },
      { variant: 'result-text', tone: 'accent', className: 'text-(--g-violet)' },
      { variant: 'status', tone: 'win', className: 'text-(--g-success)' },
      { variant: 'status', tone: 'loss', className: 'text-(--g-danger)' },
      { variant: 'status', tone: 'gold', className: 'text-(--g-gold)' },
      { variant: 'status', tone: 'info', className: 'text-(--g-info)' },
      { variant: 'status', tone: 'accent', className: 'text-(--g-violet)' },
      { variant: 'live', tone: 'neutral', className: 'bg-(--g-surface-3) text-(--g-muted)' },
      { variant: 'live', tone: 'win', className: 'bg-(--g-success)/15 text-(--g-success)' },
      { variant: 'live', tone: 'info', className: 'bg-(--g-info)/15 text-(--g-info)' },
      { variant: 'live', tone: 'accent', className: 'bg-(--g-accent)/20 text-(--g-violet)' },
    ],
    defaultVariants: {
      variant: 'badge',
      tone: 'neutral',
    },
  },
);

export type GameTagTone = NonNullable<VariantProps<typeof gameTagVariants>['tone']>;

export interface GameTagProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof gameTagVariants> {}

const GameTag = React.forwardRef<HTMLSpanElement, GameTagProps>(
  ({ variant, tone, className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(gameTagVariants({ variant, tone }), className)}
      {...props}
    />
  ),
);
GameTag.displayName = 'GameTag';

// eslint-disable-next-line react-refresh/only-export-components
export { GameTag, gameTagVariants };
