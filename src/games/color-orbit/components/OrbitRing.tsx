import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../core';
import type { ColorOrbitColor } from '../types';
import { SPIN_MS, WEDGES, WEDGE_OF_BEAD } from '../utils/colorOrbit';
import { COLOR_FILL } from '../utils/colorStyle';
import ringImage from '../../../assets/games/ring-of-fortune/assets/images/Ring.svg';
import arrowImage from '../../../assets/games/ring-of-fortune/assets/images/Arrow.svg';

const STEP = 360 / WEDGES.length;
/** How far clockwise of true Ring.svg draws its wedges: the first wedge's center, measured from the art's paths. */
const ART_SKEW = 0.234;
/** Full turns the ring makes before it brings its bead to the pointer. */
const TURNS = 4;
/** Where the pointer sits: degrees clockwise from the top of the ring. */
const POINTER_AT = 180;
/** The angle `turns` full turns past `from` that rests where `to` does. */
const ahead = (from: number, to: number, turns: number) => to + 360 * (Math.ceil((from - to) / 360) + turns);

/** The ring's angle with the center of `bead`'s wedge at the pointer. */
const restOf = (bead: number) => POINTER_AT - (WEDGE_OF_BEAD[bead]! * STEP + ART_SKEW);

/** One color's dot, used in controls, history and round details. */
export function BeadDot({ color, className }: { color: ColorOrbitColor; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-3 shrink-0 rounded-full', className)}
      style={{ background: COLOR_FILL[color] }}
    />
  );
}

/**
 * The supplied SVG wheel rotates under its fixed bottom arrow. It always rests
 * with the center of the bead's wedge at the arrow's tip, spun there or not.
 */
export function OrbitRing({
  bead,
  spinId,
}: {
  /** The bead at the pointer. */
  bead: number;
  spinId: number;
}) {
  const reduce = useReducedMotion();
  const [pose, setPose] = useState({ spinId, bead, deg: restOf(bead), spun: false });

  if (pose.spinId !== spinId || pose.bead !== bead) {
    const rest = restOf(bead);
    setPose(
      pose.spinId !== spinId
        ? { spinId, bead, deg: ahead(pose.deg, rest, TURNS), spun: true }
        : { spinId, bead, deg: rest, spun: false },
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <motion.img
        src={ringImage}
        alt=""
        draggable={false}
        className="absolute inset-0 size-full select-none"
        initial={false}
        animate={{
          rotate: pose.deg,
          transition: pose.spun && !reduce ? { duration: SPIN_MS / 1000, ease: [0.16, 0.72, 0.2, 1] } : { duration: 0 },
        }}
      />
      <img
        src={arrowImage}
        alt=""
        draggable={false}
        className="absolute left-1/2 top-[88%] z-10 h-auto w-[3%] -translate-x-1/2 select-none"
      />
    </div>
  );
}
