import type { HTMLAttributes, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';
import { GameHeading } from './GameHeading';

/** Flat panel surface (below-frame panels, stat tiles, sub-panels). */
const gameCardVariants = cva('relative flex flex-col overflow-hidden', {
  variants: {
    variant: {
      /** Frame-level surface. */
      surface: 'g-plate rounded-(--g-radius-lg) bg-(--g-surface)',
      /** Raised tile inside a surface. */
      tile: 'rounded-(--g-radius) bg-(--g-surface-2)',
      /** Recessed area (inside the controls column or the stage). */
      inset: 'rounded-(--g-radius) border border-(--g-border) bg-(--g-input)',
    },
  },
  defaultVariants: { variant: 'surface' },
});

export interface GameCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof gameCardVariants> {
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  padded?: boolean;
}

export function GameCard({
  title,
  icon,
  action,
  padded = true,
  variant,
  className,
  children,
  ...rest
}: GameCardProps) {
  return (
    <div className={cn(gameCardVariants({ variant }), className)} {...rest}>
      {title || action ? (
        <div className="flex items-center justify-between gap-2 border-b border-(--g-border) px-4 py-3">
          <div className="flex items-center gap-2">
            {icon ? (
              <span className="flex size-6 items-center justify-center text-(--g-muted) [&_svg]:size-4">
                {icon}
              </span>
            ) : null}
            <GameHeading as="h3" variant="label" className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-fg)">
              {title}
            </GameHeading>
          </div>
          {action ? <div className="flex items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn('min-h-0 flex-1', padded && 'p-4')}>{children}</div>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export { gameCardVariants };
