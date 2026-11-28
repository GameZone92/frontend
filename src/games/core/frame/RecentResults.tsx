import { AnimatePresence, motion } from 'framer-motion';

import { cn } from '../lib/cn';
import { GameTag, type GameTagTone } from '../ui/GameTag';

export interface RecentResult {
  id: string;
  label: string;
  tone: GameTagTone;
  title?: string;
}

export interface RecentResultsProps {
  /** Newest first. */
  items: ReadonlyArray<RecentResult>;
  /** How many chips to show (default 6). */
  max?: number;
  className?: string;
}

const MOBILE_MAX = 4;

/** Strip of the latest round results, top-right of the stage (Shuffle style). */
export function RecentResults({ items, max = 6, className }: RecentResultsProps) {
  const visible = items.slice(0, max);
  if (visible.length === 0) return null;
  return (
    <ul className={cn('flex max-w-full items-center gap-1 overflow-hidden frame-sm:gap-1.5', className)}>
      <AnimatePresence initial={false}>
        {visible.map((r, i) => (
          <motion.li
            key={r.id}
            // Phones only have room for the newest few next to the status pill.
            className={i >= MOBILE_MAX ? 'frame-max-sm:hidden' : undefined}
            layout
            initial={{ opacity: 0, x: -12, scale: 0.9 }}
            animate={{ opacity: i === visible.length - 1 && visible.length === max ? 0.6 : 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <GameTag variant="result" tone={r.tone} title={r.title}>
              {r.label}
            </GameTag>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
