import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../core';
import { BINGO_DRAW_COUNT } from '../utils/bingo';
import { BingoBall } from './BingoBall';

const PER_ROW = BINGO_DRAW_COUNT / 2;

interface BingoDispenserProps {
  visibleDrawn: number[];
  isDrawing: boolean;
}

function Row({ balls, offset }: { balls: number[]; offset: number }) {
  return (
    <div className="g-bingo-tube grid grid-cols-10 place-items-center gap-0.5 p-1 frame-sm:gap-1">
      {Array.from({ length: PER_ROW }, (_, i) => {
        const n = balls[i];
        return (
          <span
            key={offset + i}
            className="relative aspect-square w-full max-w-7"
          >
            <span aria-hidden className="g-bingo-slot absolute inset-0" />
            {n !== undefined ? (
              <motion.span
                className="absolute inset-0 flex"
                initial={{ scale: 0, rotate: -60 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <BingoBall number={n} className="size-full" />
              </motion.span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

/** The ball tube: balls-left counter, two rows of 10 drawn balls and the latest ball on the right. */
export const BingoDispenser = memo(function BingoDispenser({
  visibleDrawn,
  isDrawing,
}: BingoDispenserProps) {
  const latest =
    visibleDrawn.length > 0 ? visibleDrawn[visibleDrawn.length - 1]! : null;
  const ballsLeft = Math.max(0, BINGO_DRAW_COUNT - visibleDrawn.length);

  return (
    <div className="flex w-full max-w-140 flex-col items-center gap-2">
      {/* Pulses with a gold ring while the balls are dropping. */}
      <div
        className={cn(
          'flex items-center gap-1.5 rounded-full border bg-(--g-bg)/70 px-3.5 py-0.5 text-(length:--g-text-2xs) font-semibold transition-colors',
          isDrawing
            ? 'animate-pulse border-(--g-gold)/50 text-(--g-gold) ring-2 ring-(--g-gold)/30'
            : 'border-(--g-border) text-(--g-muted)',
        )}
      >
        <span>Balls left</span>
        <span className="text-(length:--g-text-xs) font-bold tabular-nums text-(--g-fg)">
          {ballsLeft}
        </span>
      </div>

      <div className="flex w-full items-center gap-2 frame-sm:gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1 frame-sm:gap-1.5">
          <Row balls={visibleDrawn.slice(0, PER_ROW)} offset={0} />
          <Row
            balls={visibleDrawn.slice(PER_ROW, BINGO_DRAW_COUNT)}
            offset={PER_ROW}
          />
        </div>

        <div className="g-bingo-tube g-bingo-well relative flex size-14 shrink-0 items-center justify-center frame-sm:size-16">
          <AnimatePresence mode="popLayout" initial={false}>
            {latest !== null ? (
              <motion.span
                key={latest}
                className="flex"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
              >
                <BingoBall
                  number={latest}
                  className="size-11 frame-sm:size-12"
                  textClassName="text-(length:--g-text-base) frame-sm:text-(length:--g-text-lg)"
                />
              </motion.span>
            ) : (
              <span aria-hidden className="g-bingo-slot size-11 frame-sm:size-12" />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
});
