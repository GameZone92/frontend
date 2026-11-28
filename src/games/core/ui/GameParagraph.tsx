import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

/** Body text inside the games. `variant` sets size, `tone` sets colour. */
const gameParagraphVariants = cva('m-0 leading-normal', {
  variants: {
    variant: {
      /** Stage helper line under the main value. */
      /* a skin can give stage hints a plate (--g-hint-bg / --g-hint-px) so they stay legible on textured stages */
      hint: 'rounded-(--g-radius) [background:var(--g-hint-bg,transparent)] [padding-inline:var(--g-hint-px,0px)] text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))]',
      /** Fine print, empty states. */
      caption: 'text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]',
      /** Inline form error / warning. */
      error: 'text-center text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold',
      /** Numeric line (tabular). */
      stat: 'text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold tabular-nums',
    },
    tone: {
      muted: 'text-(--g-muted)',
      default: 'text-(--g-fg)',
      success: 'text-(--g-success)',
      danger: 'text-(--g-danger)',
      gold: 'text-(--g-gold)',
    },
  },
  compoundVariants: [{ variant: 'error', className: 'text-(--g-danger)' }],
  defaultVariants: {
    variant: 'hint',
    tone: 'muted',
  },
});

export interface GameParagraphProps
  extends
    React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof gameParagraphVariants> {}

const GameParagraph = React.forwardRef<HTMLParagraphElement, GameParagraphProps>(
  ({ variant, tone, className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(
        gameParagraphVariants({ variant, tone: variant === 'error' ? null : tone }),
        className,
      )}
      {...props}
    />
  ),
);
GameParagraph.displayName = 'GameParagraph';

// eslint-disable-next-line react-refresh/only-export-components
export { GameParagraph, gameParagraphVariants };
