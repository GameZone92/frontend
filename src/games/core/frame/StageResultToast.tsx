import { useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { cn } from '../lib/cn';
import { StageLayerContext } from './FrameStage';

export type ResultTone = 'win' | 'loss' | 'push' | 'gold';

export interface StageResultToastProps {
  /** Render the toast (false hides it with an exit animation). */
  show: boolean;
  /** Changes re-trigger the enter animation. */
  resultKey: string;
  tone: ResultTone;
  /** Small caption ("Cashed out", "Busted", "Push" …). */
  label: ReactNode;
  /** Main value ("+$12.40"). */
  value: ReactNode;
  /** Optional secondary line (multiplier). */
  detail?: ReactNode;
  /**
   * `corner` (default): the card top-right / phone banner described below.
   * `center`: a larger card in the middle of the stage at every size, shown
   * for as long as `show` is true (for a game's special wins).
   */
  placement?: 'corner' | 'center';
  className?: string;
}

const TONE: Record<ResultTone, string> = {
  win: 'border-(--g-success)/60 text-(--g-success)',
  loss: 'border-(--g-danger)/50 text-(--g-danger)',
  push: 'border-(--g-border) text-(--g-fg)/80',
  gold: 'border-(--g-gold)/60 text-(--g-gold)',
};

/** How long the phone banner stays over the stage header before it fades. */
const MOBILE_HOLD_MS = 3000;

/**
 * Round result. From md up a card top-right, below the stage header, shown
 * while `show` is true. Below md a one-line banner over the header row that
 * fades after a few seconds: it covers the status pill and result chips, which
 * then keep showing the outcome, and it keeps the board itself clear.
 */
export function StageResultToast({
  show,
  resultKey,
  tone,
  label,
  value,
  detail,
  placement = 'corner',
  className,
}: StageResultToastProps) {
  const stage = useContext(StageLayerContext);
  const [expiredKey, setExpiredKey] = useState<string | null>(null);
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setExpiredKey(resultKey), MOBILE_HOLD_MS);
    return () => clearTimeout(t);
  }, [show, resultKey]);
  const collapsed = expiredKey === resultKey;

  // Inside a FrameStage whose layer has not mounted yet: wait one commit.
  if (stage && !stage.layer) return null;

  const centered = placement === 'center' ? (
    <AnimatePresence>
      {show ? (
        <motion.div
          key={resultKey}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4"
        >
          <div
            className={cn(
              'flex min-w-42 max-w-full flex-col items-center rounded-(--g-radius) border-2 bg-(--g-surface)/95 px-6 py-4 text-center g-elev-2 backdrop-blur frame-md:min-w-50 frame-md:px-8 frame-md:py-5',
              TONE[tone],
              className,
            )}
          >
            <div className="truncate text-(length:--g-text-xs) font-bold uppercase tracking-[0.08em] opacity-80">
              {label}
            </div>
            <div className="font-(family-name:--g-font-heading) text-(length:--g-text-3xl) font-bold tabular-nums leading-tight frame-md:text-(length:--g-text-4xl)">
              {value}
            </div>
            {detail ? (
              <div className="text-(length:--g-text-sm) font-semibold tabular-nums text-(--g-muted)">{detail}</div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  ) : null;

  const toast = centered ?? (
    <AnimatePresence>
      {show ? (
        <motion.div
          key={resultKey}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-none absolute inset-x-2 top-2 z-20 flex justify-center frame-sm:top-2.5 frame-md:inset-x-auto frame-md:right-4 frame-md:top-[calc(var(--g-stage-head,0px)+1rem)]"
        >
          <div
            className={cn(
              'flex min-h-8.5 w-full min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 bg-(--g-surface)/95 px-3 py-1 text-center g-elev-2 backdrop-blur transition-[opacity,translate] duration-300',
              'frame-sm:min-h-9 frame-md:min-h-0 frame-md:w-auto frame-md:min-w-[132px] frame-md:flex-col frame-md:gap-0 frame-md:whitespace-normal frame-md:rounded-(--g-radius) frame-md:px-4 frame-md:py-2.5',
              collapsed && 'frame-max-md:-translate-y-2 frame-max-md:opacity-0',
              TONE[tone],
              className,
            )}
          >
            <div className="truncate text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] opacity-80">
              {label}
            </div>
            <div className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-tight frame-md:text-(length:--g-text-2xl)">
              {value}
            </div>
            {detail ? (
              <div className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted) max-[359px]:hidden">
                {detail}
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
  return stage?.layer ? createPortal(toast, stage.layer) : toast;
}
