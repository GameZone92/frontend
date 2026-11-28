import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

/** Input surface (Shuffle bet field: dark fill, 8px radius, violet focus). */
const gameInputVariants = cva(
  'flex items-center gap-2 border border-(--g-border) bg-(--g-input) transition-colors duration-150 focus-within:border-(--g-primary) has-[input:disabled]:opacity-60',
  {
    variants: {
      variant: {
        default: 'h-10 rounded-(--g-radius) pl-3 pr-1.5 frame-sm:h-11',
        /** Small inline field (dice target, crash auto cash-out). */
        compact: 'h-8 rounded-[6px] px-2',
        /** Read-only display (profit on win). */
        readonly:
          'h-10 rounded-(--g-radius) bg-(--g-surface-2) px-3 focus-within:border-(--g-border) frame-sm:h-11',
      },
      invalid: {
        true: 'border-(--g-danger)/70',
        false: '',
      },
    },
    defaultVariants: { variant: 'default', invalid: false },
  },
);

export interface GameInputProps
  extends
    Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'>,
    Omit<VariantProps<typeof gameInputVariants>, 'invalid'> {
  label?: ReactNode;
  /** Shown at the right of the label row (e.g. a balance or a USD value). */
  labelAside?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  error?: string;
  /** Classes for the outer wrapper. */
  wrapperClassName?: string;
}

export const GameInput = forwardRef<HTMLInputElement, GameInputProps>(
  function GameInput(
    {
      label,
      labelAside,
      prefix,
      suffix,
      error,
      variant,
      className,
      wrapperClassName,
      id,
      ...rest
    },
    ref,
  ) {
    const autoId = useId();
    const inputId = id ?? autoId;
    return (
      <div className={cn('flex min-w-0 flex-col gap-1.5', wrapperClassName)}>
        {label || labelAside ? (
          <div className="flex items-center justify-between gap-2">
            {label ? (
              <label
                htmlFor={inputId}
                className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)"
              >
                {label}
              </label>
            ) : (
              <span />
            )}
            {labelAside ? (
              <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
                {labelAside}
              </span>
            ) : null}
          </div>
        ) : null}
        <div className={gameInputVariants({ variant, invalid: !!error })}>
          {prefix ? (
            <span className="flex shrink-0 items-center text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-muted)">
              {prefix}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'h-full w-full min-w-0 bg-transparent text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold tabular-nums text-(--g-fg) outline-none placeholder:text-(--g-muted)/60 disabled:cursor-not-allowed',
              className,
            )}
            {...rest}
          />
          {suffix ? (
            <span className="flex shrink-0 items-center gap-1">{suffix}</span>
          ) : null}
        </div>
        {error ? (
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] text-(--g-danger)">{error}</span>
        ) : null}
      </div>
    );
  },
);

// eslint-disable-next-line react-refresh/only-export-components
export { gameInputVariants };
