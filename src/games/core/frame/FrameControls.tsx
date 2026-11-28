import type { ReactNode } from 'react';

import { cn } from '../lib/cn';
import { GameTabs, type GameTab } from '../ui/GameTabs';

export interface FrameControlsProps<T extends string = string> {
  /** Optional mode tabs (e.g. Manual / Auto) shown above the controls. */
  tabs?: ReadonlyArray<GameTab<T>>;
  tab?: T;
  onTabChange?: (id: T) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Controls column of the frame. Children are laid out in a vertical stack; a
 * child with `order-first frame-wide:order-none` (the play button) moves to the top on
 * mobile, like Shuffle.
 */
export function FrameControls<T extends string = string>({
  tabs,
  tab,
  onTabChange,
  children,
  className,
}: FrameControlsProps<T>) {
  return (
    <aside
      className={cn(
        'g-tex-surface flex min-w-0 flex-col gap-3 border-t border-(--g-border) bg-(--g-surface) p-3 frame-sm:gap-4 frame-sm:p-4 frame-wide:border-t-0 frame-wide:border-r',
        className,
      )}
    >
      {tabs && tab !== undefined && onTabChange ? (
        <GameTabs tabs={tabs} value={tab} onChange={onTabChange} />
      ) : null}
      <div className="flex flex-col gap-3 frame-sm:gap-4">{children}</div>
    </aside>
  );
}
