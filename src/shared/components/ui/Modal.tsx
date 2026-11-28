import { type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { Heading } from './Heading';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

const SIZE_CLASS: Record<NonNullable<ModalProps['size']>, string> = {
  md: 'max-w-md',
  lg: 'max-w-xl',
  xl: 'max-w-4xl',
};

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    const scrollY = window.scrollY;
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevOverflow = document.body.style.overflow;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [open, onClose]);

  if (!open) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <Button
        type="button"
        variant="plain"
        size="none"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 z-(--z-modal) animate-fade-in bg-black/70 backdrop-blur-sm focus-visible:ring-0"
      />

      <div
        className="fixed inset-0 z-[calc(var(--z-modal)+1)] animate-fade-in overflow-y-auto overscroll-contain"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex min-h-full items-center justify-center p-4">
          <div
            className={[
              'surface-sheen relative w-full animate-pop-in overflow-hidden rounded-2xl border border-border bg-card shadow-2xl',
              SIZE_CLASS[size],
            ].join(' ')}
          >
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-20 h-8 w-8 rounded-full"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Button>

            {title ? (
              <div className="border-b border-border px-5 py-4 pr-14">
                <Heading variant="dialog" className="text-xl">{title}</Heading>
              </div>
            ) : null}
            <div
              className={[
                'text-foreground/85',
                title ? 'px-5 py-4' : 'px-5 py-4 pr-14',
              ].join(' ')}
            >
              {children}
            </div>
            {footer ? (
              <div className="flex justify-end gap-2 border-t border-border bg-secondary/40 px-5 py-3">
                {footer}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
