import type { ReactNode } from 'react';

import { cn } from '../lib/cn';
import { GameButton } from './GameButton';

export interface GameTab<T extends string> {
  id: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface GameTabsProps<T extends string> {
  tabs: ReadonlyArray<GameTab<T>>;
  value: T;
  onChange: (id: T) => void;
  /** `pill` (Manual / Auto in the controls) or `underline` (panels below the frame). */
  variant?: 'pill' | 'underline';
  className?: string;
}

/** Tab switcher. Only renders the tab buttons; the caller renders the panel. */
export function GameTabs<T extends string>({
  tabs,
  value,
  onChange,
  variant = 'pill',
  className,
}: GameTabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={cn('flex items-center gap-5 overflow-x-auto', className)}
      >
        {tabs.map((t) => (
          <GameButton
            key={t.id}
            role="tab"
            variant="plain"
            size="none"
            aria-selected={t.id === value}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
            className="h-11 border-b-2 border-transparent text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold text-(--g-muted) hover:text-(--g-fg) aria-selected:border-(--g-primary) aria-selected:text-(--g-fg)"
          >
            {t.label}
          </GameButton>
        ))}
      </div>
    );
  }
  return (
    <div
      role="tablist"
      className={cn(
        'grid gap-1 rounded-full bg-(--g-input) p-1',
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((t) => (
        <GameButton
          key={t.id}
          role="tab"
          variant="segment"
          size="none"
          aria-selected={t.id === value}
          disabled={t.disabled}
          onClick={() => onChange(t.id)}
          className="h-9 rounded-full text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-semibold"
        >
          {t.label}
        </GameButton>
      ))}
    </div>
  );
}
