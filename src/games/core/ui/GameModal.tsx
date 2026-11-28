import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '../lib/cn';
import { GAME_SKIN_ATTR, SkinRootContext, useGameSkin } from '../skin';
import { themeStyle, useGameTheme } from '../theme';
import { GameButton } from './GameButton';
import { GameHeading } from './GameHeading';
import { CloseIcon } from './icons';

export interface GameModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Click on the backdrop closes the dialog (default true). */
  dismissible?: boolean;
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<GameModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
  xl: 'max-w-4xl',
};

/** Dialog for the games (clone of the platform Modal, games tokens). */
export function GameModal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  dismissible = true,
  className,
}: GameModalProps) {
  const theme = useGameTheme();
  const skin = useGameSkin();
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const scrollY = window.scrollY;
    const { position, top, width, overflow } = document.body.style;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.position = position;
      document.body.style.top = top;
      document.body.style.width = width;
      document.body.style.overflow = overflow;
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  // The dialog is portalled out of the frame, so it re-declares the frame's skin and theme.
  return createPortal(
    <SkinRootContext.Provider value={root}>
      <div
        ref={setRoot}
        className="g-root tabular-nums"
        style={themeStyle(theme)}
        {...(skin ? { [GAME_SKIN_ATTR]: skin } : undefined)}
      >
        <div
          aria-hidden
          onClick={dismissible ? onClose : undefined}
          className="g-anim-fade-in g-scrim fixed inset-0 z-(--g-z-modal)"
        />
        <div
          className="g-anim-fade-in pointer-events-none fixed inset-0 z-[calc(var(--g-z-modal)+1)] overflow-y-auto overscroll-contain @container/game"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className={cn(
                'g-anim-pop-in g-plate-modal pointer-events-auto relative w-full overflow-hidden rounded-(--g-radius-lg) bg-(--g-surface)',
                SIZE_CLASS[size],
                className,
              )}
            >
              <GameButton
                variant="ghost"
                size="icon-sm"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-3 top-3 z-20"
              >
                <CloseIcon />
              </GameButton>
              {title ? (
                <div className="border-b border-(--g-border) px-5 py-4 px-8">
                  <GameHeading as="h2" variant="panel">
                    {title}
                  </GameHeading>
                </div>
              ) : null}
              <div
                className={cn(
                  'text-(--g-fg)/90',
                  title ? 'px-5 py-4' : 'px-5 py-4 ',
                )}
              >
                {children}
              </div>
              {footer ? (
                <div className="flex justify-end gap-2 border-t border-(--g-border) bg-(--g-surface-2)/50 px-5 py-3">
                  {footer}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </SkinRootContext.Provider>,
    document.body,
  );
}
