import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

const HEADING_FONT = 'font-(family-name:--g-font-heading)';
const BODY_FONT = 'font-(family-name:--g-font-body)';

/**
 * Headings used inside the games. Clone of the platform `Heading` with a games
 * scale: giant stage numbers, result values, panel and frame titles.
 */
const gameHeadingVariants = cva('m-0 leading-none', {
  variants: {
    variant: {
      /** Giant number on the stage (roll, multiplier, payout). */
      'stage-value': `${HEADING_FONT} text-(length:--g-text-6xl) [line-height:var(--tw-leading,var(--g-lh-6xl))] font-bold tabular-nums frame-sm:text-(length:--g-text-8xl) frame-sm:[line-height:var(--tw-leading,var(--g-lh-8xl))]`,
      /** Large result value (toast amount, hand total). */
      result: `${HEADING_FONT} text-(length:--g-text-3xl) [line-height:var(--tw-leading,var(--g-lh-3xl))] font-bold tabular-nums`,
      /** Section / dialog title. */
      panel: `${HEADING_FONT} text-(length:--g-text-2xl) [line-height:var(--tw-leading,var(--g-lh-2xl))] font-bold`,
      /** Game name in the frame footer. */
      'frame-title': `${HEADING_FONT} text-(length:--g-text-xl) [line-height:var(--tw-leading,var(--g-lh-xl))] font-bold`,
      /** Small uppercase label (field labels, stat labels, table headers). */
      label: `${BODY_FONT} text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)`,
      /** Eyebrow above a value (stat label). */
      eyebrow: `${BODY_FONT} text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold uppercase tracking-wider text-(--g-muted)`,
    },
  },
  defaultVariants: {
    variant: 'panel',
  },
});

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';

export interface GameHeadingProps
  extends
    React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof gameHeadingVariants> {
  as?: HeadingTag;
}

const GameHeading = React.forwardRef<HTMLHeadingElement, GameHeadingProps>(
  ({ as: Tag = 'h3', variant, className, ...props }, ref) => (
    <Tag
      ref={ref}
      className={cn(gameHeadingVariants({ variant }), className)}
      {...props}
    />
  ),
);
GameHeading.displayName = 'GameHeading';

// eslint-disable-next-line react-refresh/only-export-components
export { GameHeading, gameHeadingVariants };
