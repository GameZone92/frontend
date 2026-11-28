import { useEffect, useRef, useState } from 'react';
import { motion, useAnimation, type TargetAndTransition } from 'framer-motion';
import { Die3D, useSkinVar, type DieValue } from '../../core';

/** Three-quarter view per resting face, so the cube shows three sides. */
const FACE_ANGLES: Record<DieValue, { x: number; y: number }> = {
  1: { x: -24, y: 32 },
  2: { x: -24, y: 122 },
  3: { x: 66, y: 32 },
  4: { x: -114, y: 32 },
  5: { x: -24, y: -58 },
  6: { x: -24, y: 212 },
};

const DURATION = 0.7;
const EASE = [0.22, 1, 0.36, 1] as const;

export interface BingoDiceProps {
  /** Changes on every roll; 0 = never rolled. */
  rollKey: number;
  /** Edge length in px. */
  size?: number;
}

/**
 * Small die for the "New cards" button: hops, squashes and tumbles to a new face
 * each time `rollKey` changes. Built on `Die3D`, so it follows the skin
 * (`--g-die-mode: flat` keeps the hop and spin and swaps the face; `die-face-*` art).
 */
export function BingoDice({ rollKey, size = 18 }: BingoDiceProps) {
  const flat = useSkinVar('--g-die-mode', 'cube') === 'flat';
  const [face, setFace] = useState<DieValue>(1);
  const [tumble, setTumble] = useState<TargetAndTransition>();
  const faceRef = useRef<DieValue>(1);
  const rollingUntil = useRef(0);
  const hop = useAnimation();
  const shadow = useAnimation();

  useEffect(() => {
    if (rollKey === 0) return;
    // Always land on a different face.
    const next = (((faceRef.current + Math.floor(Math.random() * 5)) % 6) + 1) as DieValue;
    faceRef.current = next;
    setFace(next);

    const to = FACE_ANGLES[next];
    const transition = { duration: DURATION, ease: EASE };
    rollingUntil.current = performance.now() + DURATION * 1000;
    void shadow.start({
      scale: [1, 0.5, 0.4, 0.8, 1],
      opacity: [0.5, 0.2, 0.15, 0.4, 0.5],
      transition: { duration: DURATION, ease: 'easeInOut' },
    });
    void hop.start({
      y: [0, -18, -22, -8, 0],
      scale: [1, 1.25, 1.15, 0.95, 1],
      // A flat die cannot tumble in 3D, so it spins in the plane instead.
      ...(flat ? { rotate: [0, 180, 360, 0] } : null),
      transition,
    });
    if (!flat) {
      setTumble({
        rotateX: [to.x, to.x + 720, to.x],
        rotateY: [to.y, to.y + 1080, to.y],
        rotateZ: [0, 180, 360, 0],
        transition,
      });
    }
  }, [rollKey, flat, hop, shadow]);

  const rest = FACE_ANGLES[face];

  // Hover: tilt the cube a little towards the viewer (not while it is tumbling, nor when flat).
  const tilt = (on: boolean) => {
    if (flat || performance.now() < rollingUntil.current) return;
    const r = FACE_ANGLES[faceRef.current];
    setTumble({
      rotateX: r.x + (on ? 10 : 0),
      rotateY: r.y + (on ? 15 : 0),
      rotateZ: 0,
      transition: { duration: 0.2 },
    });
  };

  return (
    <motion.span
      aria-hidden
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      whileHover={{ scale: 1.15, transition: { duration: 0.2 } }}
      onHoverStart={() => tilt(true)}
      onHoverEnd={() => tilt(false)}
    >
      {/* Ground shadow: shrinks while the die is in the air (scaled by the skin's shadow dial). */}
      <motion.span
        animate={shadow}
        initial={{ opacity: 0.5 }}
        className="g-deco pointer-events-none absolute -bottom-1.5 rounded-full blur-[1.5px]"
        style={{
          width: size * 0.9,
          height: size * 0.35,
          background: 'oklch(0 0 0 / calc(0.6 * var(--g-shadow)))',
        }}
      />
      <motion.span animate={hop} className="relative flex">
        <Die3D
          size={size}
          value={face}
          rotate={{ x: rest.x, y: rest.y, z: 0 }}
          animate={tumble}
        />
      </motion.span>
    </motion.span>
  );
}
