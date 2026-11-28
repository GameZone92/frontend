import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

/**
 * Every button inside the games. Clone of the platform `Button`, with variants
 * that only exist in the games (bet / cash-out, ½ & 2× adjusters, quick-amount
 * chips, segmented options, in-game actions, footer icons).
 */
const gameButtonVariants = cva(
  `relative inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-semibold leading-none border-0 border-none transition-[background-color,color,border-color,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--g-primary)/60 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-']):not([class*='h-'])]:size-4`,
  {
    variants: {
      variant: {
        /** Primary bet / play button (Shuffle "Bet"). */
        bet: 'g-btn rounded-(--g-radius) border-0 border-none bg-(--g-primary) font-semibold text-(--g-primary-fg) hover:bg-(--g-primary-hover) active:scale-[0.98] disabled:bg-(--g-surface-3) disabled:text-(--g-muted) disabled:opacity-100',
        /** Cash-out / collect while a round is running. */
        cashout:
          'g-btn rounded-(--g-radius) border-0 border-none bg-(--g-gold) font-semibold text-(--g-gold-fg) hover:brightness-95 active:scale-[0.98] disabled:bg-(--g-surface-3) disabled:text-(--g-muted) disabled:opacity-100',
        /** Neutral filled button. */
        secondary:
          'g-btn rounded-(--g-radius) border-0 border-none bg-(--g-surface-3) text-(--g-fg) hover:bg-(--g-surface-3)/70 active:scale-[0.98]',
        /** ½ and 2× buttons inside the bet amount input. */
        adjust:
          'rounded-[6px] border-0 border-none bg-(--g-surface-3) text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold text-(--g-fg)/80 hover:bg-(--g-surface-3)/70 hover:text-(--g-fg)',
        /** Quick-amount / preset chip ($5, $10, 2× …). Selected state from aria-pressed. */
        chip: 'rounded-(--g-radius) border border-(--g-border) bg-(--g-input) text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-fg)/85 hover:border-(--g-control-accent)/50 hover:text-(--g-fg) active:scale-[0.97] aria-pressed:border-(--g-control-accent) aria-pressed:bg-(--g-control-accent)/15 aria-pressed:text-(--g-fg)',
        /**
         * Option inside a `GameSegmented` track. Active state from aria-pressed /
         * aria-selected / aria-checked.
         */
        segment:
          'rounded-[6px] border-0 border-none text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-muted) hover:text-(--g-fg) aria-pressed:bg-(--g-surface-3) aria-pressed:text-(--g-fg) aria-selected:bg-(--g-surface-3) aria-selected:text-(--g-fg) aria-checked:bg-(--g-surface-3) aria-checked:text-(--g-fg)',
        /** In-game action (Hit, Stand, Higher, Lower, Hold …). */
        action:
          'rounded-(--g-radius) border-0 border-none bg-(--g-surface-2) font-semibold text-(--g-fg) hover:bg-(--g-surface-3) active:scale-[0.97] aria-pressed:bg-(--g-control-accent)/15',
        /** Icon button in the frame footer. */
        'footer-icon':
          'rounded-(--g-radius) border-0 border-none text-(--g-muted) hover:bg-(--g-surface-2) hover:text-(--g-fg) aria-pressed:text-(--g-fg)',
        /** Outlined low-emphasis button. */
        outline:
          'rounded-(--g-radius) border border-(--g-border) bg-transparent text-(--g-fg)/85 hover:bg-(--g-surface-2) hover:text-(--g-fg)',
        ghost:
          'rounded-(--g-radius) border-0 border-none text-(--g-muted) hover:bg-(--g-surface-2) hover:text-(--g-fg)',
        /** No visual treatment: for tiles / cells that style themselves. */
        plain: 'font-normal border-0 border-none',
      },
      size: {
        sm: 'h-8 px-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]',
        md: 'h-10 px-4 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))]',
        lg: 'h-12 px-5 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))]',
        /** Full-width primary bet button. */
        bet: 'h-11 w-full px-5 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] frame-sm:h-[52px]',
        /** ½ / 2× adjuster. */
        adjust: 'h-7 min-w-9 px-2',
        icon: 'size-9',
        'icon-sm': 'size-8',
        none: '',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
    },
  },
);

export interface GameButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof gameButtonVariants> {}

const GameButton = React.forwardRef<HTMLButtonElement, GameButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(gameButtonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
GameButton.displayName = 'GameButton';

// eslint-disable-next-line react-refresh/only-export-components
export { GameButton, gameButtonVariants };
