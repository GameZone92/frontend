import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@shared/lib/cn';

/**
 * Every anchor in the app. Navigation links are 16px medium; the active state
 * is a filled row rather than a coloured edge, so nothing shifts when it
 * changes.
 */
const linkVariants = cva('', {
  variants: {
    variant: {
      /** Unstyled: for `<Button asChild>` wrappers that supply their own look. */
      plain: '',
      /** Inline text link inside body copy. */
      inline: 'text-(--violet-light) underline-offset-4 hover:underline',
      /** Wordmark. */
      brand:
        'inline-flex items-center gap-2.5 text-xl font-bold tracking-normal text-foreground [font-family:var(--font-heading)] sm:text-2xl',
      brandModal:
        'inline-flex items-center gap-2.5 text-lg font-bold tracking-normal text-foreground [font-family:var(--font-heading)] [&>.brand-mark]:hidden!',
      /** Header navigation. */
      nav: 'text-[16px] font-medium text-muted-foreground hover:text-foreground',
      /** Sidebar entry; active state via data-active. */
      side: 'flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground data-[active=true]:bg-secondary data-[active=true]:font-semibold data-[active=true]:text-foreground [&_svg]:size-[18px] [&_svg]:shrink-0',
      /** Footer column link. */
      footer:
        'my-2.5 block text-sm text-muted-foreground hover:text-foreground',
      /** Square icon link (social profiles). */
      social:
        'inline-flex size-9 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground hover:border-foreground/20 hover:text-foreground [&_svg]:size-4',
      /** Mobile navigation entry. */
      mobile:
        'rounded-lg px-3 py-2.5 text-sm font-medium text-foreground data-[active=true]:bg-secondary data-[active=true]:font-semibold',
      /** Tab in a `Tabs` bar; active state via data-active. */
      tab: 'inline-flex items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground data-[active=true]:bg-secondary data-[active=true]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0',
    },
  },
  defaultVariants: {
    variant: 'inline',
  },
});

export interface LinkProps
  extends
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  /** Opens in a new tab with a safe `rel`. */
  external?: boolean;
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ variant, className, external = false, ...props }, ref) => (
    <a
      ref={ref}
      className={cn(linkVariants({ variant }), className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    />
  ),
);
Link.displayName = 'Link';

// eslint-disable-next-line react-refresh/only-export-components
export { Link, linkVariants };
