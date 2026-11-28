import { AnimatePresence, motion, useReducedMotion, type Transition } from 'framer-motion';
import { useEffect, useState } from 'react';
import { GameTag, type RecentResult } from '../../core';

const MAX = 6;
/** Phones only have room for the newest few next to the status pill. */
const MOBILE_MAX = 4;
/** The `frame-sm` container breakpoint (src/index.css). */
const FRAME_SM = 592;

/** Smooth ease-out, so a chip glides in and settles instead of snapping. */
const SLIDE: Transition = { duration: 0.45, ease: [0.22, 1, 0.36, 1] };
const STILL: Transition = { duration: 0 };

/** 6 chips, or 4 while the game container is phone-narrow; follows the container, like the CSS breakpoints. */
function useChipCount(el: HTMLElement | null) {
  const [count, setCount] = useState(MAX);
  useEffect(() => {
    const host = el?.closest<HTMLElement>('.\\@container\\/game');
    if (!host) return;
    const ro = new ResizeObserver(([entry]) => setCount(entry.contentRect.width >= FRAME_SM ? MAX : MOBILE_MAX));
    ro.observe(host);
    return () => ro.disconnect();
  }, [el]);
  return count;
}

/**
 * The latest spin results, top-right of the stage, newest first (same chips as the platform's `RecentResults`).
 *
 * Instead of moving chips around after the fact, each chip opens and closes its own width: the new chip opens
 * on the left while the oldest closes on the right, at the same pace. The strip stays anchored at the right,
 * so the chips in between slide over in one continuous motion.
 */
export function RecentChips({ items }: { items: ReadonlyArray<RecentResult> }) {
  const [el, setEl] = useState<HTMLUListElement | null>(null);
  const max = useChipCount(el);
  const reduced = useReducedMotion();
  const transition = reduced ? STILL : SLIDE;
  const visible = items.slice(0, max);
  const full = visible.length === max;

  return (
    <ul ref={setEl} className="flex max-w-full items-center overflow-hidden">
      <AnimatePresence initial={false}>
        {visible.map((r, i) => (
          <motion.li
            key={r.id}
            className="shrink-0 overflow-hidden"
            initial={{ width: 0, opacity: 0, scale: 0.85 }}
            animate={{ width: 'auto', opacity: full && i === visible.length - 1 ? 0.6 : 1, scale: 1 }}
            exit={{ width: 0, opacity: 0, scale: 0.85 }}
            transition={transition}
          >
            {/* The gap lives inside the chip's box, so it opens and closes with it. */}
            <div className="w-max pl-1 frame-sm:pl-1.5">
              <GameTag variant="result" tone={r.tone} title={r.title}>
                {r.label}
              </GameTag>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
