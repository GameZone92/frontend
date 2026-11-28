import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import { DIE_REST, Die3D, cn, type DieValue } from '../../core';
import type { ColorDiceColor } from '../types';
import { COLORS } from '../utils/colorDice';
import { COLOR_FILL } from '../utils/colorStyle';
import { ColorPanel } from './ColorFace';

/** Face 1 is the first color, face 6 the last. */
const valueOf = (color: ColorDiceColor) => (COLORS.indexOf(color) + 1) as DieValue;

const FACES = Object.fromEntries(
  COLORS.map((color, i) => [i + 1, <ColorPanel key={color} color={color} className="absolute inset-[7%] rounded-[16%]" />]),
) as Record<DieValue, ReactNode>;

/**
 * The camera, outside the tumble so every face rests at the same angle: seen
 * from above and from the middle of the three dice, the result faces the viewer
 * with the top and one side showing.
 */
const PITCH = -20;
const YAW = [-24, 10, 24];

/** How far the faces turned away from the light darken once the die has landed, so the result stands out. */
const SHADE = 0.5;

/** The color panels, with `result` lit and the rest in shade (`null` while the die is in the air). */
const shadedFaces = (result: DieValue | null) =>
  Object.fromEntries(
    COLORS.map((color, i) => [
      i + 1,
      <>
        <ColorPanel key={color} color={color} className="absolute inset-[7%] rounded-[16%]" />
        <span
          aria-hidden
          className="absolute inset-0 rounded-[inherit] bg-black transition-opacity duration-200"
          style={{ opacity: result && result !== i + 1 ? SHADE : 0 }}
        />
      </>,
    ]),
  ) as Record<DieValue, ReactNode>;

const restOf = (color: ColorDiceColor) => DIE_REST[valueOf(color)];

/** The angle `turns` full turns past `from` that rests where `to` does. */
const ahead = (from: number, to: number, turns: number) => to + 360 * (Math.ceil((from - to) / 360) + turns);

/** Seconds from a roll's start until die `index` lands; the store's roll time leaves room for the last. */
const landAfter = (index: number) => 1 + index * 0.3;

type Pose = { rollId: number; color: ColorDiceColor; x: number; y: number; rolled: boolean };

/** A die at rest, face on: the same body and face as on the stage, for the history and the verifier. */
export function ColorDieIcon({ color, size = 20 }: { color: ColorDiceColor; size?: number }) {
  return <Die3D mode="flat" size={size} value={valueOf(color)} faces={FACES} className="shrink-0" />;
}

/**
 * One color die: a cube that tumbles around its X and Y axes when `rollId`
 * changes and lands on `color`, the three of them one after another. Always a
 * cube, whatever the skin's `--g-die-mode` (the perspective is in theme.ts).
 */
export function ColorDiceDie({
  color,
  rollId,
  index,
  size,
  state = 'none',
}: {
  color: ColorDiceColor;
  rollId: number;
  index: number;
  size: number;
  /** After the roll settles: `hit` glows in the color, `dim` steps back. */
  state?: 'none' | 'hit' | 'dim';
}) {
  const reduce = useReducedMotion();
  const land = landAfter(index);
  const [pose, setPose] = useState<Pose>(() => ({ rollId, color, ...restOf(color), rolled: false }));

  // A new roll tumbles a few turns onto the new face; a face set without a roll (restored state) just shows.
  if (pose.rollId !== rollId || pose.color !== color) {
    const rest = restOf(color);
    setPose(
      pose.rollId !== rollId
        ? { rollId, color, x: ahead(pose.x, rest.x, 2 + index), y: ahead(pose.y, rest.y, 3), rolled: true }
        : { rollId, color, ...rest, rolled: false },
    );
  }

  const hop = useAnimation();
  const shadow = useAnimation();
  const mountedRoll = useRef(rollId);
  useEffect(() => {
    if (rollId === mountedRoll.current || reduce) return;
    // Whole `transform` keyframes (not y / rotate / scale), so the hop runs as a browser animation off the
    // main thread and keeps moving while the page re-renders; one ease per segment, as before.
    const times = [0, 0.3, 0.62, 0.8, 1];
    const timing = { duration: land, times, ease: times.slice(1).map(() => 'easeOut' as const) };
    const lift = [0, -size * 0.9, 0, -size * 0.16, 0];
    void hop.start({ transform: lift.map((y) => `translateY(${y}px)`), transition: timing });
    void shadow.start({
      transform: [1, 0.45, 1, 0.85, 1].map((s) => `scale(${s})`),
      opacity: [0.55, 0.2, 0.55, 0.45, 0.55],
      transition: timing,
    });
  }, [rollId, reduce, land, size, hop, shadow]);

  // Compared during render, so the shade never stays on for a frame when a roll starts.
  const [landedRoll, setLandedRoll] = useState(rollId);
  const landed = landedRoll === rollId;
  useEffect(() => {
    if (landed) return undefined;
    const settle = window.setTimeout(() => setLandedRoll(rollId), reduce ? 0 : land * 1000);
    return () => window.clearTimeout(settle);
  }, [landed, rollId, land, reduce]);

  return (
    <div
      className={cn('relative flex flex-col items-center transition-opacity duration-300', state === 'dim' && 'opacity-45')}
      style={{ width: size }}
    >
      <motion.div animate={hop} className="relative z-10">
        <div
          className="transition-[filter] duration-300"
          style={{
            filter:
              state === 'hit'
                ? `drop-shadow(0 0 ${Math.round(size * 0.18)}px color-mix(in oklab, ${COLOR_FILL[color]} 75%, transparent))`
                : undefined,
          }}
        >
          <Die3D
            mode="cube"
            size={size}
            value={valueOf(color)}
            faces={shadedFaces(landed ? valueOf(color) : null)}
            animate={{
              // A transform string tumbles on the compositor too (the turns interpolate angle by angle).
              transform: `rotateX(${PITCH}deg) rotateY(${YAW[index]}deg) rotateX(${pose.x}deg) rotateY(${pose.y}deg)`,
              transition: pose.rolled && !reduce ? { duration: land, ease: [0.18, 0.75, 0.3, 1] } : { duration: 0 },
            }}
          />
        </div>
      </motion.div>
      {/* Ground shadow: shrinks while the die is in the air (scaled by the skin's shadow dial). */}
      <motion.span
        aria-hidden
        animate={shadow}
        initial={{ opacity: 0.55 }}
        className="g-deco pointer-events-none -mt-1 rounded-full blur-[3px]"
        style={{
          width: size * 0.85,
          height: size * 0.16,
          background: 'oklch(0 0 0 / calc(0.6 * var(--g-shadow)))',
        }}
      />
    </div>
  );
}
