import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@shared/lib/cn';

/**
 * Body-text scale: 20 / 18 / 16 / 14px, all at a generous line-height so
 * multi-line copy stays easy to scan. `variant` sets the size, `tone` the colour.
 * Nothing here is bolder than regular weight; emphasis belongs to headings.
 */
const paragraphVariants = cva('m-0 font-normal [text-wrap:pretty]', {
  variants: {
    variant: {
      /** Intro / hero / dialog copy. */
      lead: 'text-lg leading-relaxed sm:text-xl sm:leading-[1.6]',
      /** Standard body copy (FAQ answers, long-form text). */
      body: 'text-base leading-relaxed',
      /** Supporting copy in cards, bands and forms. */
      small: 'text-sm leading-[1.6]',
      /** Fine print / notes / field errors. */
      caption: 'text-xs leading-normal',
    },
    tone: {
      muted: 'text-muted-foreground',
      default: 'text-foreground',
      destructive: 'text-destructive',
      success: 'text-success',
    },
  },
  defaultVariants: {
    variant: 'body',
    tone: 'muted',
  },
});

export interface ParagraphProps
  extends
    React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof paragraphVariants> {}

const Paragraph = React.forwardRef<HTMLParagraphElement, ParagraphProps>(
  ({ variant, tone, className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(paragraphVariants({ variant, tone }), className)}
      {...props}
    />
  ),
);
Paragraph.displayName = 'Paragraph';

// eslint-disable-next-line react-refresh/only-export-components
export { Paragraph, paragraphVariants };
