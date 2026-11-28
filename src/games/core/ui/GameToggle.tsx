import * as React from 'react';

import { cn } from '../lib/cn';

export interface GameToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'children'
> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  /** Label on the left, switch on the right (settings row). */
  labelFirst?: boolean;
}

/** Switch (clone of the platform Toggle, Shuffle `Switch_switchElement`). */
const GameToggle = React.forwardRef<HTMLButtonElement, GameToggleProps>(
  (
    { checked, onCheckedChange, label, labelFirst = false, className, disabled, onClick, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onCheckedChange?.(!checked);
      }}
      className={cn(
        'group inline-flex cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] text-(--g-fg) focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
        labelFirst && 'w-full flex-row-reverse justify-between',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'relative flex h-6 w-[2.625rem] shrink-0 items-center rounded-full transition-[background-color,box-shadow] duration-150',
          checked ? 'bg-(--g-control-accent)' : 'bg-(--g-surface-3)',
          'group-focus-visible:ring-2 group-focus-visible:ring-(--g-primary)/60',
          '[@media(hover:hover)]:group-hover:not-disabled:shadow-[0_0_0_1px_var(--g-fg)]',
        )}
      >
        <span
          className={cn(
            'absolute left-1 size-[18px] rounded-full bg-(--g-fg) transition-transform duration-150',
            checked ? 'translate-x-[1rem]' : 'translate-x-0',
          )}
        />
      </span>
      {label != null && <span>{label}</span>}
    </button>
  ),
);
GameToggle.displayName = 'GameToggle';

export { GameToggle };
