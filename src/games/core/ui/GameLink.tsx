import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

/** Anchors inside the games (frame footer, inline links in rules). */
const gameLinkVariants = cva('', {
  variants: {
    variant: {
      inline: 'text-(--g-violet) underline-offset-4 hover:underline',
      footer:
        'inline-flex items-center gap-1.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-muted) hover:text-(--g-fg)',
    },
  },
  defaultVariants: {
    variant: 'inline',
  },
});

export interface GameLinkProps
  extends
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof gameLinkVariants> {
  external?: boolean;
}

const GameLink = React.forwardRef<HTMLAnchorElement, GameLinkProps>(
  ({ variant, className, external = false, ...props }, ref) => (
    <a
      ref={ref}
      className={cn(gameLinkVariants({ variant }), className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    />
  ),
);
GameLink.displayName = 'GameLink';

// eslint-disable-next-line react-refresh/only-export-components
export { GameLink, gameLinkVariants };
