import type { ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

import { cn } from '../lib/cn';
import { useSkinNumber } from '../skin';

export interface Tilt3DProps {
  children: ReactNode;
  /** Max tilt in degrees (default 6). */
  max?: number;
  /** Perspective distance in px (default 1100). */
  perspective?: number;
  className?: string;
}

/**
 * Wraps a scene and tilts it a few degrees toward the pointer, for a subtle
 * parallax 3D feel. Does nothing under `prefers-reduced-motion` or when the skin
 * sets `--g-parallax: 0`.
 */
export function Tilt3D({ children, max = 6, perspective = 1100, className }: Tilt3DProps) {
  const reducedMotion = useReducedMotion();
  const parallax = useSkinNumber('--g-parallax', 1);
  const reduce = reducedMotion || parallax === 0;
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-max, max]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [max, -max]);

  return (
    <div
      className={cn('flex h-full w-full items-center justify-center', className)}
      style={reduce ? undefined : { perspective }}
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <motion.div
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="flex w-full max-w-full flex-col items-center"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Soft shadow that sits under a floating 3D object (place inside a `relative` box). */
export function GroundShadow({ className }: { className?: string }) {
  return <span aria-hidden className={cn('g-ground-shadow', className)} />;
}
