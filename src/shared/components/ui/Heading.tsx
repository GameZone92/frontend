import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@shared/lib/cn';

const HEADING_FONT = '[font-family:var(--font-heading)]';
const BODY_FONT = '[font-family:var(--font-body)]';

/**
 * Heading scale. Every variant is semibold in Clash Display (`--font-heading`),
 * which is already tightly spaced, so tracking stays at or near zero and the
 * base styles add a touch of word spacing. Sizes step down one notch below the
 * `sm` breakpoint. The HTML level is chosen separately with `as`.
 */
const headingVariants = cva('m-0 [text-wrap:balance]', {
  variants: {
    variant: {
      /** Hero / page title. */
      display: `${HEADING_FONT} text-3xl font-semibold leading-[1.1] tracking-[-0.01em] sm:text-4xl lg:text-5xl`,
      /** Promo banner title. */
      banner: `${HEADING_FONT} text-2xl font-semibold leading-[1.15] tracking-[-0.005em] sm:text-3xl`,
      /** Section title. */
      section: `${HEADING_FONT} text-xl font-semibold leading-tight tracking-normal sm:text-2xl`,
      /** Call-to-action band title. */
      cta: `${HEADING_FONT} text-2xl font-semibold leading-[1.15] tracking-[-0.005em] sm:text-3xl`,
      /** Dialog / panel title. */
      dialog: `${HEADING_FONT} text-lg font-semibold leading-tight tracking-normal sm:text-xl`,
      /** Feature band title. */
      band: `${HEADING_FONT} text-xl font-semibold leading-tight tracking-normal sm:text-2xl`,
      /** Item / step / card title: body size, semibold. */
      item: `${HEADING_FONT} text-base font-semibold leading-snug tracking-[0.01em]`,
      /** Small uppercase label (pricing tier, footer column, form group). The only uppercase text style in the system. */
      label: `${BODY_FONT} text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground`,
      /** Wordmark: the heaviest weight in the system (Clash Display tops out at 700). */
      brand: `${HEADING_FONT} text-xl font-bold leading-none tracking-normal sm:text-2xl`,
    },
  },
  defaultVariants: {
    variant: 'section',
  },
});

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface HeadingProps
  extends
    React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  /** HTML heading level to render. Defaults to `h2`. */
  as?: HeadingTag;
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as: Tag = 'h2', variant, className, ...props }, ref) => (
    <Tag
      ref={ref}
      className={cn(headingVariants({ variant }), className)}
      {...props}
    />
  ),
);
Heading.displayName = 'Heading';

// eslint-disable-next-line react-refresh/only-export-components
export { Heading, headingVariants };
