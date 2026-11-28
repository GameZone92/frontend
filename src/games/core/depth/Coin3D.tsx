import type { CSSProperties, ReactNode } from 'react';
import { motion, type TargetAndTransition, type Transition } from 'framer-motion';

import { cn } from '../lib/cn';
import { TONE_COLOR, darken, lighten, type DepthTone } from './tones';

export interface Coin3DProps {
  /** Diameter in px. */
  size?: number;
  /** Edge thickness in px (default ~9% of the diameter). */
  thickness?: number;
  tone?: DepthTone;
  /** Printed on the front face. */
  front?: ReactNode;
  /** Printed on the back face. */
  back?: ReactNode;
  /** Flip angle in degrees around the horizontal axis (180 = back face up). */
  rotateX?: number;
  /** Extra rotation around the vertical axis for a slight 3D tilt. */
  rotateY?: number;
  /** Lift above the ground in px (use during the flip). */
  lift?: number;
  transition?: Transition;
  /** Framer-motion keyframes to animate instead of `rotateX`. */
  animate?: TargetAndTransition;
  className?: string;
}

const SLICES = 12;

/**
 * Thick 3D coin built from stacked discs, so its edge is visible mid-flip.
 * Control it with `rotateX` (and a `transition`) or pass full `animate`.
 *
 * Skin hooks: `--g-depth-scale` (thickness; 0 = a flat disc), `--g-coin-slices`,
 * `--g-perspective`. Put `<GameAsset slot="coin-heads" …>` in `front` / `back` to swap the art.
 */
export function Coin3D({
  size = 160,
  thickness,
  tone = 'gold',
  front,
  back,
  rotateX = 0,
  rotateY = 0,
  lift = 0,
  transition = { duration: 0.6, ease: 'easeOut' },
  animate,
  className,
}: Coin3DProps) {
  const t = thickness ?? Math.max(6, Math.round(size * 0.09));
  const base = TONE_COLOR[tone];
  const vars = {
    '--coin-mid': lighten(base, 14),
    '--coin-rim': darken(base, 28),
    width: size,
    height: size,
  } as CSSProperties;

  return (
    <div className={cn('g-coin-scene relative', className)} style={vars}>
      <motion.div
        className="g-coin h-full w-full"
        initial={false}
        animate={animate ?? { rotateX, rotateY, y: -lift }}
        transition={transition}
      >
        {Array.from({ length: SLICES }, (_, i) => (
          <div
            key={i}
            className="g-coin-slice"
            style={{ transform: `translateZ(calc(${-t / 2 + (i * t) / (SLICES - 1)}px * var(--g-depth-scale)))` }}
          />
        ))}
        <div className="g-coin-face" style={{ transform: `translateZ(calc(${t / 2}px * var(--g-depth-scale)))` }}>
          {front}
        </div>
        <div
          className="g-coin-face"
          style={{ transform: `rotateX(180deg) translateZ(calc(${t / 2}px * var(--g-depth-scale)))` }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
}
