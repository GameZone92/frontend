import { useState, type ReactNode } from 'react';

import { cn } from '../lib/cn';
import { GAME_SKIN_ATTR, GameIdContext, SkinRootContext } from '../skin';
import { GameThemeContext, themeStyle, type GameTheme } from '../theme';

export interface GameFrameProps {
  /** Game id, exposed as `data-game` for per-game CSS hooks. */
  gameId: string;
  theme?: GameTheme;
  /**
   * Skin for this game only (`core/skins/<name>.css`). Omit to follow whatever
   * `data-g-skin` is set on an ancestor (usually `<html>`), or the default look.
   */
  skin?: string;
  /** Left column: `<FrameControls>`. */
  controls: ReactNode;
  /** Right column: `<FrameStage>`. */
  stage: ReactNode;
  /** Bottom bar: `<FrameFooter>`. */
  footer?: ReactNode;
  /** Content under the frame (history / stats tabs). */
  below?: ReactNode;
  /**
   * `columns` (default): the controls sit beside the stage once the frame is
   * wide enough. `stacked`: the controls stay under the stage at every width.
   */
  layout?: 'columns' | 'stacked';
  /**
   * Panel beside the frame once it is wide enough, under it otherwise (e.g. a
   * live bets list). The frame's own content then sizes to the frame alone.
   */
  aside?: ReactNode;
  className?: string;
}

/**
 * Shuffle Originals game frame: one bordered surface with the controls column
 * on the left, the stage on the right and a footer bar. On small screens the
 * stage comes first and the controls follow.
 *
 * The root carries `data-game`, the per-game theme variables and (optionally)
 * `data-g-skin`; it is also where skin variables and assets are read from.
 */
export function GameFrame({
  gameId,
  theme,
  skin,
  controls,
  stage,
  footer,
  below,
  layout = 'columns',
  aside,
  className,
}: GameFrameProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const skinAttr = skin ? { [GAME_SKIN_ATTR]: skin } : undefined;
  const plate = (
    <div className="g-plate overflow-hidden rounded-(--g-radius-lg) bg-(--g-surface)">
      {layout === 'stacked' ? (
        <div className="flex flex-col">
          {stage}
          {controls}
        </div>
      ) : (
        /* Side by side once the frame itself is wide enough (not the
           viewport): the docked chat can narrow the content column. */
        <div className="flex flex-col-reverse frame-wide:grid frame-wide:grid-cols-[var(--g-controls-width)_minmax(0,1fr)]">
          {controls}
          {stage}
        </div>
      )}
      {footer}
    </div>
  );
  return (
    <SkinRootContext.Provider value={root}>
      <GameIdContext.Provider value={gameId}>
      <GameThemeContext.Provider value={theme}>
        <section
          ref={setRoot}
          data-game={gameId}
          {...skinAttr}
          style={themeStyle(theme)}
          className={cn('g-root @container/game tabular-nums mx-auto flex w-full max-w-(--g-frame-max) flex-col gap-4 pb-10', className)}
        >
          {aside ? (
            <div className="flex flex-col gap-4 frame-wide:grid frame-wide:grid-cols-[minmax(0,1fr)_var(--g-controls-width)]">
              {/* Its own `game` container, so the stage's breakpoints follow the plate, not the plate + aside */}
              <div className="@container/game min-w-0">{plate}</div>
              {aside}
            </div>
          ) : (
            plate
          )}
          {below}
        </section>
      </GameThemeContext.Provider>
      </GameIdContext.Provider>
    </SkinRootContext.Provider>
  );
}
