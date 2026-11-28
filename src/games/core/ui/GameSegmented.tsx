import type { ReactNode } from 'react';

import { cn } from '../lib/cn';
import { GameButton } from './GameButton';

export interface SegmentOption<T extends string | number> {
  value: T;
  label: ReactNode;
  /** Extra classes for this option (e.g. a colour swatch). */
  className?: string;
  disabled?: boolean;
  title?: string;
}

export interface GameSegmentedProps<T extends string | number> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  label?: ReactNode;
  labelAside?: ReactNode;
  /** Option height: `md` (default) or `sm`. */
  size?: 'sm' | 'md';
  className?: string;
  'aria-label'?: string;
}

/**
 * Segmented selector (risk, difficulty, mode, colour …): a dark track with the
 * active option raised, like Shuffle's risk picker.
 */
export function GameSegmented<T extends string | number>({
  options,
  value,
  onChange,
  disabled,
  label,
  labelAside,
  size = 'sm',
  className,
  ...aria
}: GameSegmentedProps<T>) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label || labelAside ? (
        <div className="flex items-center justify-between gap-2 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>{label}</span>
          {labelAside ? <span className="tabular-nums">{labelAside}</span> : null}
        </div>
      ) : null}
      <div
        role="group"
        aria-label={aria['aria-label']}
        className="grid gap-1 rounded-(--g-radius) border border-(--g-border) bg-(--g-input) p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((o) => (
          <GameButton
            key={String(o.value)}
            variant="segment"
            size="none"
            aria-pressed={o.value === value}
            disabled={disabled || o.disabled}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cn(size === 'sm' ? 'h-7 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]' : 'h-9', 'px-2', o.className)}
          >
            {o.label}
          </GameButton>
        ))}
      </div>
    </div>
  );
}
