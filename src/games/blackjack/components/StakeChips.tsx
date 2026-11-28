import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Chip3D, cn, type DepthTone } from '../../core';

/** How many chips represent a stake, and which colour the stack is. */
const tierFor = (a: number) => (a <= 0 ? 0 : a < 5 ? 1 : a < 25 ? 2 : a < 100 ? 3 : a < 500 ? 4 : a < 2500 ? 5 : 6);
const toneFor = (a: number): DepthTone =>
  a < 10 ? 'info' : a < 50 ? 'success' : a < 250 ? 'violet' : a < 1000 ? 'danger' : 'gold';
const compact = (a: number): string => {
  if (a <= 0) return '0';
  if (a < 1000) return String(Math.round(a));
  if (a < 1_000_000) {
    const val = a / 1000;
    return val >= 100 ? `${Math.round(val)}K` : val % 1 === 0 ? `${val}K` : `${val.toFixed(1).replace(/\.0$/, '')}K`;
  }
  const val = a / 1_000_000;
  return val >= 100 ? `${Math.round(val)}M` : val % 1 === 0 ? `${val}M` : `${val.toFixed(1).replace(/\.0$/, '')}M`;
};

export interface StakeChipsProps {
  amount: number;
  size?: number;
  /** Vertical offset per chip in px. */
  gap?: number;
  className?: string;
}

/**
 * Stack of chips for a stake. The chip count and colour follow the amount, and
 * each chip drops in when the stack grows.
 */
export function StakeChips({ amount, size = 44, gap = 5, className }: StakeChipsProps) {
  const reduce = useReducedMotion();
  const n = tierFor(amount);
  const tone = toneFor(amount);
  return (
    <div
      className={cn('relative', className)}
      style={{ width: size, height: size + gap * 5 + 6 }}
    >
      <AnimatePresence initial={false}>
        {Array.from({ length: n }, (_, i) => (
          <motion.div
            key={i}
            className="absolute left-0"
            style={{ bottom: i * gap, zIndex: i }}
            initial={reduce ? false : { y: -36, opacity: 0, scale: 1.12 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, transition: { duration: 0.14 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 26, delay: i * 0.04 }}
          >
            <Chip3D tone={tone} size={size}>
              {i === n - 1 ? compact(amount) : undefined}
            </Chip3D>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
