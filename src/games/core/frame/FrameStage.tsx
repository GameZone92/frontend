import { createContext, useState, type ReactNode } from 'react';

import { cn } from '../lib/cn';
import { StageBackdrop, type StageBackdropVariant } from '../depth/StageBackdrop';

/**
 * Overlay layer of the nearest `<FrameStage>` (null until it mounts). Stage
 * overlays such as `<StageResultToast>` portal into it so they are positioned
 * against the whole stage (header row included), not the game's own board.
 * `undefined` outside a FrameStage.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const StageLayerContext = createContext<{ layer: HTMLElement | null } | undefined>(undefined);

export interface FrameStageProps {
  /** Left of the stage header (e.g. a status pill). */
  topLeft?: ReactNode;
  /** Right of the stage header (usually `<RecentResults>`). */
  topRight?: ReactNode;
  /** Scene behind the board (default `spotlight`). */
  backdrop?: StageBackdropVariant;
  /** @deprecated use `backdrop`; `false` is the same as `backdrop="none"`. */
  grid?: boolean;
  children: ReactNode;
  className?: string;
  /** Classes for the content area under the header. */
  contentClassName?: string;
}

/**
 * Stage of the frame: darker area that hosts the game's board. Its root carries
 * `g-stage` (no styles) so a skin can scope tokens to the board only.
 */
export function FrameStage({
  topLeft,
  topRight,
  backdrop = 'spotlight',
  grid = true,
  children,
  className,
  contentClassName,
}: FrameStageProps) {
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const hasHeader = !!(topLeft || topRight);
  return (
    <div
      className={cn(
        'g-stage relative flex min-h-[360px] min-w-0 flex-col overflow-hidden bg-(--g-stage) frame-sm:min-h-[440px] frame-wide:min-h-[580px]',
        className,
      )}
    >
      <StageBackdrop variant={grid ? backdrop : 'none'} />
      {hasHeader ? (
        <div className="relative z-10 flex min-h-10 w-full items-center justify-between gap-2 px-2.5 pt-2.5 frame-sm:min-h-12 frame-sm:gap-3 frame-sm:px-4 frame-sm:pt-3">
          <div className="flex shrink-0 items-center gap-2">{topLeft}</div>
          <div className="flex min-w-0 flex-1 justify-end">{topRight}</div>
        </div>
      ) : null}
      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col items-center justify-start px-2.5 py-3 frame-sm:px-4 frame-sm:py-6',
          contentClassName,
        )}
      >
        <StageLayerContext.Provider value={{ layer }}>{children}</StageLayerContext.Provider>
      </div>
      {/* Overlay layer: --g-stage-head is the header row height, so overlays can sit just under it. */}
      <div
        ref={setLayer}
        className={cn(
          'pointer-events-none absolute inset-0 z-20',
          hasHeader ? '[--g-stage-head:2.5rem] frame-sm:[--g-stage-head:3rem]' : '[--g-stage-head:0px]',
        )}
      />
    </div>
  );
}
