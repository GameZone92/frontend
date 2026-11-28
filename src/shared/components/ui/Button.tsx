import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@shared/lib/cn';
import { startCase } from '@shared/utils/helper';

/**
 * Button labels are title case and semibold at 16px (14px for `sm`, 18px for `xl`), on a
 * 36 / 40 / 44 / 48px height ladder. Focus is a 2px offset ring so keyboard
 * users always see it, whatever the surface behind the button.
 */
const buttonVariants = cva(
  `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold leading-none tracking-normal cursor-pointer transition-[color,background-color,border-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-']):not([class*='h-'])]:size-4`,
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:scale-[0.98]',
        destructive:
          'bg-destructive text-foreground shadow-sm hover:bg-destructive/90',
        outline:
          'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground shadow-sm hover:bg-accent active:scale-[0.98]',
        success: 'bg-success text-success-foreground hover:bg-success/90',
        gold: 'bg-gold text-success-foreground hover:bg-gold/90',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',

        // Project-specific variants
        /** Tinted red action (reset / sign out) – softer than `destructive`. */
        'destructive-soft':
          'border border-destructive/30 bg-destructive/10 text-destructive hover:border-destructive/50 hover:bg-destructive/20',
        /** Low-emphasis text action (footer links, inline nav). */
        muted: 'text-muted-foreground hover:text-foreground',
        /** Selectable chip / switch. Reads aria-pressed, aria-checked, aria-selected or aria-current="page". */
        toggle:
          'border border-border bg-secondary/40 font-medium text-muted-foreground hover:border-foreground/20 hover:bg-secondary hover:text-foreground aria-pressed:border-success/40 aria-pressed:bg-success/10 aria-pressed:text-success aria-checked:border-success/40 aria-checked:bg-success/10 aria-checked:text-success aria-selected:border-success/40 aria-selected:bg-success/10 aria-selected:text-success aria-[current=page]:border-success/40 aria-[current=page]:bg-success/10 aria-[current=page]:text-success',
        /** Segmented-control tab. Active state comes from aria-pressed. */
        tab: 'font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-foreground',
        /** No visual treatment: for composite rows (accordion headers, scrims) that style themselves. */
        plain: 'rounded-none font-normal',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-lg px-5',
        xl: 'h-12 rounded-lg px-6 text-base',
        xxl: 'h-13 rounded-lg px-7 text-base',
        icon: 'h-10 w-10',
        'icon-sm': 'h-8 w-8',
        'icon-lg': 'h-11 w-11',
        /** No sizing: the caller controls padding/height. */
        none: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Title-case the text label (default). Set false for labels that must render verbatim. */
  titleCase?: boolean;
}

/**
 * Title-cases text nodes, descending through wrapper elements (span, Link under `asChild`).
 * A single child stays a single child so `Slot` can still merge onto it.
 */
function titleCaseChildren(children: React.ReactNode): React.ReactNode {
  if (Array.isArray(children)) {
    return React.Children.map(children, titleCaseChildren);
  }
  if (typeof children === 'string') return startCase(children);
  if (
    React.isValidElement<{ children?: React.ReactNode }>(children) &&
    children.props.children != null
  ) {
    return React.cloneElement(
      children,
      undefined,
      titleCaseChildren(children.props.children),
    );
  }
  return children;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      titleCase = true,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {titleCase ? titleCaseChildren(children) : children}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
