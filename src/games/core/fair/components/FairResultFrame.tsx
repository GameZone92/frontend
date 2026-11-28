import { Suspense, useState, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { GAME_SKIN_ATTR, GameIdContext, SkinRootContext } from '../../skin';
import { GameThemeContext, themeStyle } from '../../theme';
import { GameParagraph } from '../../ui/GameParagraph';
import { getFairGame } from '../registry';
import type { FairRoundSnapshot } from '../types';

export interface FairResultFrameProps {
  snapshot: FairRoundSnapshot;
  /** Small caption above the picture. */
  caption?: ReactNode;
  className?: string;
}

/**
 * One static picture of a round, drawn by the game's registered `Frame` with
 * the game's own theme and the **flat** skin, whatever skin the page uses.
 */
export function FairResultFrame({ snapshot, caption, className }: FairResultFrameProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const game = getFairGame(snapshot.gameId);

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {caption ? (
        <div className="flex items-center justify-between gap-2 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          {caption}
        </div>
      ) : null}
      <div
        ref={setRoot}
        data-game={snapshot.gameId}
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(game?.theme)}
        className="g-root tabular-nums relative overflow-hidden rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-stage)"
      >
        <SkinRootContext.Provider value={root}>
          <GameIdContext.Provider value={snapshot.gameId}>
            <GameThemeContext.Provider value={game?.theme}>
              <div className="flex min-h-[220px] w-full flex-col items-center justify-center p-2 sm:p-4 frame-sm:p-4">
                {game ? (
                  <Suspense
                    fallback={
                      <span className="size-7 animate-spin rounded-full border-2 border-(--g-primary)/25 border-t-(--g-primary)" />
                    }
                  >
                    <game.Frame snapshot={snapshot} />
                  </Suspense>
                ) : (
                  <GameParagraph variant="caption">
                    No verifier is installed for “{snapshot.gameName}”.
                  </GameParagraph>
                )}
              </div>
              {!snapshot.complete ? (
                <GameParagraph
                  variant="caption"
                  className="border-t border-(--g-border) px-4 py-2 text-center"
                >
                  The full layout of this round was not recorded; only the outcome is shown.
                </GameParagraph>
              ) : null}
            </GameThemeContext.Provider>
          </GameIdContext.Provider>
        </SkinRootContext.Provider>
      </div>
    </div>
  );
}
