import type { CSSProperties, ReactNode } from 'react';
import { motion, type TargetAndTransition, type Transition } from 'framer-motion';

import { cn } from '../lib/cn';
import { GameAsset, useSkinVar } from '../skin';

export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

/** Cube rotation (deg) that brings each face toward the viewer. */
// eslint-disable-next-line react-refresh/only-export-components
export const DIE_REST: Record<DieValue, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  6: { x: 0, y: 180 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  2: { x: -90, y: 0 },
  5: { x: 90, y: 0 },
};

const PIPS: Record<DieValue, Array<[number, number]>> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

function Pips({ value, size }: { value: DieValue; size: number }) {
  const pip = size * 0.15;
  return (
    <div
      className="grid h-[68%] w-[68%] grid-cols-3 grid-rows-3 place-items-center"
      aria-hidden
    >
      {PIPS[value].map(([r, c]) => (
        <span
          key={`${r}-${c}`}
          className="g-pip"
          style={{ width: pip, height: pip, gridRow: r + 1, gridColumn: c + 1 }}
        />
      ))}
    </div>
  );
}

export interface Die3DProps {
  /** Edge length in px. */
  size?: number;
  /** Body colour; defaults to `--g-die`, else ivory like a real die. */
  color?: string;
  /** Resting face. Ignored when `animate` or `rotate` is given. */
  value?: DieValue;
  /** Explicit rotation in degrees. */
  rotate?: { x: number; y: number; z?: number };
  /** Custom contents per face, in the order [1,2,3,4,5,6] (replaces pips). */
  faces?: Partial<Record<DieValue, ReactNode>>;
  animate?: TargetAndTransition;
  transition?: Transition;
  className?: string;
  mode?: 'cube' | 'flat';
}

const FACE_TRANSFORM: Record<DieValue, (h: number) => string> = {
  1: (h) => `translateZ(${h}px)`,
  6: (h) => `rotateY(180deg) translateZ(${h}px)`,
  3: (h) => `rotateY(90deg) translateZ(${h}px)`,
  4: (h) => `rotateY(-90deg) translateZ(${h}px)`,
  2: (h) => `rotateX(90deg) translateZ(${h}px)`,
  5: (h) => `rotateX(-90deg) translateZ(${h}px)`,
};

/**
 * Six-sided 3D die. Set `value`/`rotate`, or drive `animate` for a tumble.
 *
 * Skin hooks: asset slots `die-face-1` … `die-face-6` (replace the pips);
 * `--g-die-mode: flat` renders a single flat face showing `value` instead of the cube;
 * `--g-die` (body), `--g-pip-hi` / `--g-pip-lo` (pips) recolour the default die.
 */
export function Die3D({
  size = 96,
  color = 'var(--g-die, oklch(0.96 0.01 85))',
  value = 1,
  rotate,
  faces,
  animate,
  transition = { duration: 0.6, ease: 'easeOut' },
  className,
  mode,
}: Die3DProps) {
  const skinMode = useSkinVar('--g-die-mode', 'cube');
  const flat = (mode ?? skinMode) === 'flat';
  const rest = rotate ?? { ...DIE_REST[value], z: 0 };
  const faceContent = (v: DieValue) => (
    <GameAsset
      slot={`die-face-${v}`}
      data={{ value: v }}
      className="size-[76%]"
      fallback={faces?.[v] ?? <Pips value={v} size={size} />}
    />
  );
  if (flat) {
    return (
      <div
        className={cn('relative', className)}
        style={{ width: size, height: size, '--die': color } as CSSProperties}
      >
        <div className="g-die-face relative! size-full">{faceContent(value)}</div>
      </div>
    );
  }
  return (
    <div
      className={cn('g-die-scene relative', className)}
      style={{ width: size, height: size, '--die': color } as CSSProperties}
    >
      <motion.div
        className="g-die h-full w-full"
        initial={false}
        animate={animate ?? { rotateX: rest.x, rotateY: rest.y, rotateZ: rest.z ?? 0, scale: 1 }}
        transition={transition}
      >
        {([1, 2, 3, 4, 5, 6] as DieValue[]).map((v) => (
          <div
            key={v}
            className="g-die-face"
            style={{ transform: FACE_TRANSFORM[v](size / 2) }}
          >
            {faces?.[v] ?? <Pips value={v} size={size} />}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
