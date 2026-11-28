import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes } from 'react';

import { cn } from '../lib/cn';
import { gameInputVariants } from './GameInput';
import { ChevronDownIcon } from './icons';

export interface GameSelectOption<T extends string = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface GameSelectProps<T extends string = string>
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> {
  label?: ReactNode;
  options: ReadonlyArray<GameSelectOption<T>>;
  value: T;
  onChange: (value: T) => void;
  wrapperClassName?: string;
}

/** Native select on the games input surface (same look as `GameInput`). */
export const GameSelect = forwardRef<HTMLSelectElement, GameSelectProps>(function GameSelect(
  { label, options, value, onChange, className, wrapperClassName, id, ...rest },
  ref,
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', wrapperClassName)}>
      {label ? (
        <label
          htmlFor={selectId}
          className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)"
        >
          {label}
        </label>
      ) : null}
      <div className={cn(gameInputVariants({ variant: 'default' }), 'relative pr-3')}>
        <select
          ref={ref}
          id={selectId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'h-full w-full min-w-0 cursor-pointer appearance-none bg-transparent pr-6 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold text-(--g-fg) outline-none disabled:cursor-not-allowed [&>option]:bg-(--g-surface) [&>option]:text-(--g-fg)',
            className,
          )}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-(--g-muted)" />
      </div>
    </div>
  );
}) as <T extends string = string>(
  props: GameSelectProps<T> & { ref?: React.Ref<HTMLSelectElement> },
) => React.ReactElement;
