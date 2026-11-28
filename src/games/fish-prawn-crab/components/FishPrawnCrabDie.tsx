import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useAnimation, useReducedMotion, type Easing } from 'framer-motion';
import { DIE_REST, Die3D, type DieValue } from '../../core';
import { DIE_LANDS_S } from '../store/fishPrawnCrabStore';
import type { FishPrawnCrabSymbol } from '../types';
import { symbolFill } from '../utils/colorStyle';
import { SYMBOLS } from '../utils/fishPrawnCrab';
import { SymbolIcon } from './SymbolIcon';

/** Face 1 is the first symbol, face 6 the last. */
const valueOf = (symbol: FishPrawnCrabSymbol) => (SYMBOLS.indexOf(symbol) + 1) as DieValue;

const FACES = Object.fromEntries(
  SYMBOLS.map((symbol, i) => [i + 1, <SymbolIcon key={symbol} symbol={symbol} className="absolute inset-[9%] size-[82%]" />]),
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

/** The symbols, with `result` lit and the rest in shade (`null` while the die is in the air). */
const shadedFaces = (result: DieValue | null) =>
  Object.fromEntries(
    SYMBOLS.map((symbol, i) => [
      i + 1,
      <>
        <SymbolIcon key={symbol} symbol={symbol} className="absolute inset-[9%] size-[82%]" />
        <span
          aria-hidden
          className="absolute inset-0 rounded-[inherit] bg-black transition-opacity duration-200"
          style={{ opacity: result && result !== i + 1 ? SHADE : 0 }}
        />
      </>,
    ]),
  ) as Record<DieValue, ReactNode>;

const restOf = (symbol: FishPrawnCrabSymbol) => DIE_REST[valueOf(symbol)];

/** The angle `turns` full turns past `from` that rests where `to` does. */
const ahead = (from: number, to: number, turns: number) => to + 360 * (Math.ceil((from - to) / 360) + turns);

type Pose = { rollId: number; symbol: FishPrawnCrabSymbol; x: number; y: number; rolled: boolean };

/** A die at rest, face on: the same body and face as in the roll, for the status line, the history and the verifier. */
export function SymbolDieIcon({ symbol, size = 22 }: { symbol: FishPrawnCrabSymbol; size?: number }) {
  return <Die3D mode="flat" size={size} value={valueOf(symbol)} faces={FACES} className="shrink-0" />;
}

/**
 * One die: when `rollId` changes it drops in from above, bounces and tumbles
 * around its X and Y axes, landing on `symbol`, the three of them one after
 * another; then it glows in the symbol's color. Always a cube, whatever the
 * skin's `--g-die-mode`, and it keeps its proportions at any size.
 */
export function FishPrawnCrabDie({
  symbol,
  rollId,
  index,
  size,
}: {
  symbol: FishPrawnCrabSymbol;
  rollId: number;
  index: number;
  size: number;
}) {
  const reduce = useReducedMotion();
  const land = DIE_LANDS_S[index]!;
  const [pose, setPose] = useState<Pose>(() => ({ rollId, symbol, ...restOf(symbol), rolled: false }));

  // A new roll tumbles a few turns onto the new face; a face set without a roll (restored state) just shows.
  if (pose.rollId !== rollId || pose.symbol !== symbol) {
    const rest = restOf(symbol);
    setPose(
      pose.rollId !== rollId
        ? { rollId, symbol, x: ahead(pose.x, rest.x, 2 + index), y: ahead(pose.y, rest.y, 3), rolled: true }
        : { rollId, symbol, ...rest, rolled: false },
    );
  }

  const hop = useAnimation();
  const shadow = useAnimation();
  const mountedRoll = useRef(rollId);
  useEffect(() => {
    if (rollId === mountedRoll.current || reduce) return;
    // Whole `transform` keyframes, so the fall and bounces run as a browser animation off the main thread.
    const times = [0, 0.48, 0.68, 0.83, 0.92, 1];
    const lift = [-1.7, 0, -0.34, 0, -0.1, 0];
    const ease: Easing[] = ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'];
    const timing = { duration: land, times, ease };
    void hop.start({ transform: lift.map((y) => `translateY(${y * size}px)`), transition: timing });
    void shadow.start({
      transform: [0.35, 1, 0.7, 1, 0.88, 1].map((s) => `scale(${s})`),
      opacity: [0.15, 0.7, 0.4, 0.7, 0.55, 0.7],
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
      className="relative flex flex-col items-center"
      style={{ width: size, '--g-perspective': `${size * 5.5}px` } as CSSProperties}
    >
      <motion.div animate={hop} className="relative z-10">
        <div
          className="transition-[filter] duration-300"
          style={{
            filter: landed
              ? `drop-shadow(0 0 ${Math.round(size * 0.2)}px color-mix(in oklab, ${symbolFill(symbol)} 80%, transparent))`
              : undefined,
          }}
        >
          <Die3D
            mode="cube"
            size={size}
            value={valueOf(symbol)}
            faces={shadedFaces(landed ? valueOf(symbol) : null)}
            animate={{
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
        initial={{ opacity: 0.7 }}
        className="g-deco pointer-events-none -mt-0.5 rounded-full blur-[5px]"
        style={{
          width: size * 0.9,
          height: size * 0.15,
          background: 'oklch(0 0 0 / calc(0.75 * var(--g-shadow)))',
        }}
      />
    </div>
  );
}
