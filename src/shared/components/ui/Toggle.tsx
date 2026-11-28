import * as React from 'react';

import { cn } from '@shared/lib/cn';

export interface ToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'children'
> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Optional text rendered next to the switch. */
  label?: React.ReactNode;
  /** Put the label before the switch (switch ends up on the right). */
  labelFirst?: boolean;
  /** Darker (near-black) off-state track, for use on lighter surfaces. */
  dark?: boolean;
  /** Extra classes for the switch track itself. */
  trackClassName?: string;
}

/**
 * Switch toggle matching Shuffle's `Switch_switchElement`:
 * 42x28 pill track, 18px white knob inset 6px, 18px travel, purple when on,
 * 1px white ring on hover, lighter violet while pressed.
 */
const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      checked,
      onCheckedChange,
      label,
      labelFirst = false,
      dark = false,
      trackClassName,
      className,
      disabled,
      onClick,
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onCheckedChange?.(!checked);
      }}
      className={cn(
        'group inline-flex cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-inherit focus-visible:outline-none disabled:cursor-default',
        labelFirst && 'flex-row-reverse',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'relative flex h-6 w-[2.625rem] shrink-0 items-center rounded-full transition-[background-color,box-shadow] duration-150',
          checked ? 'bg-primary' : dark ? 'bg-[#080808]' : 'bg-[#2a2e38]',
          'group-active:not-disabled:bg-violet-light',
          'group-disabled:bg-muted-foreground',
          'group-focus-visible:ring-2 group-focus-visible:ring-ring',
          '[@media(hover:hover)]:group-hover:not-disabled:shadow-[0_0_0_1px_#fff]',
          trackClassName,
        )}
      >
        <span
          className={cn(
            'absolute left-1 size-[18px] rounded-full bg-white transition-transform duration-150',
            checked ? 'translate-x-[1rem]' : 'translate-x-0',
          )}
        />
      </span>
      {label != null && <span>{label}</span>}
    </button>
  ),
);
Toggle.displayName = 'Toggle';

export { Toggle };
