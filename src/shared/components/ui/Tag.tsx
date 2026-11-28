import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@shared/lib/cn';

/**
 * Every small label / chip / badge. Labels are sentence case except the two
 * eyebrow styles, which are the only uppercase text in the system and use a
 * modest 0.06em tracking so they stay legible at 14px.
 */
const tagVariants = cva('', {
  variants: {
    variant: {
      /** Small uppercase lead-in above a heading. */
      eyebrow:
        'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground',
      /** Violet eyebrow. */
      'eyebrow-accent':
        'mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-violet-light',
      /** Eyebrow in a violet pill, for banners over artwork. */
      'eyebrow-pill':
        'inline-flex items-center gap-2 rounded-full bg-primary/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-foreground [&_svg]:size-4 [&_svg]:shrink-0',
      /** Header status line. */
      status:
        'mr-3 flex items-center gap-2 text-xs font-medium text-muted-foreground max-[1220px]:hidden',
      /** Right-hand note in a section header. */
      meta: 'text-sm text-muted-foreground max-sm:text-xs',
      /** Game name chip in a pricing card: a flat tint of the game's cover colour. */
      pill: 'inline-flex items-center rounded-md border border-[color:color-mix(in_oklab,var(--pill-bg,var(--secondary))_55%,transparent)] bg-[color:color-mix(in_oklab,var(--pill-bg,var(--secondary))_32%,transparent)] px-2.5 py-1 text-xs font-medium text-foreground',
      /** Tech-stack card. */
      stack:
        'surface-sheen group flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-secondary',
      /** Numeric badge (sidebar count). */
      count:
        'ml-auto rounded-full bg-primary px-2 py-px text-2xs font-semibold tabular-nums text-foreground',
      /** Corner ribbon on a pricing card. */
      ribbon:
        'absolute right-5 top-6 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-1 text-2xs font-semibold text-violet-light',
      /** Step counter above a step title. */
      step: 'mb-1.5 text-xs font-medium tabular-nums text-muted-foreground',
      /** Licence price under a game cover. */
      price: 'text-sm font-medium tabular-nums text-success',
      /** Small caption under a game cover. */
      note: 'text-xs text-muted-foreground',
      /** Small value cell (keno number, plinko step); highlight via data-active. */
      chip: 'inline-flex min-w-8 items-center justify-center rounded-md border border-border bg-secondary px-2 py-1 text-xs font-semibold tabular-nums text-foreground data-[active=true]:border-primary data-[active=true]:bg-primary',
      /** Highlight next to a game ("New", "Popular"). */
      highlight: 'text-xs font-semibold text-success',
    },
  },
  defaultVariants: {
    variant: 'pill',
  },
});

export interface TagProps
  extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof tagVariants> {
  /** Element to render. Defaults to `span`. */
  as?: 'span' | 'div';
  /** Prepends a small green live indicator (used by eyebrows). */
  live?: boolean;
}

const Tag = React.forwardRef<HTMLElement, TagProps>(
  (
    { as: Tag_ = 'span', variant, live = false, className, children, ...props },
    ref,
  ) => {
    const Comp = Tag_ as 'span';
    return (
      <Comp
        ref={ref as React.Ref<HTMLSpanElement>}
        className={cn(tagVariants({ variant }), className)}
        {...props}
      >
        {live ? (
          <i
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-success"
          />
        ) : null}
        {children}
      </Comp>
    );
  },
);
Tag.displayName = 'Tag';

// eslint-disable-next-line react-refresh/only-export-components
export { Tag, tagVariants };
