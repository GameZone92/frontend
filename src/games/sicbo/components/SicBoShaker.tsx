import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useAnimation, useReducedMotion, type Easing } from 'framer-motion';
import { DIE_REST, Die3D, cn, formatMoney, type DieValue } from '../../core';
import { DIE_LANDS_S, POPUP_MS, SHAKE_S, SLAM_S, useSicBoStore } from '../store/sicboStore';
import type { SicBoFace, SicBoResult } from '../types';
import { PIPS, RED_PIPS, pipRadius } from '../utils/pips';
import { FACES, diceLabel, rollLabel, sizeOf } from '../utils/sicbo';

const RESULT_LABEL: Record<SicBoResult['kind'], string> = {
  win: 'You won',
  loss: 'You lost',
  push: 'Stake back',
};

/** What a round paid, stake included, or the stake lost when nothing paid. */
function tallyOf(result: SicBoResult) {
  const paid = result.payout > 0;
  // Spots that lose don't pay, so a round can pay and still return less than went in.
  const partial = paid && result.kind === 'loss';
  return {
    tone: partial ? 'push' : result.kind,
    label: partial ? 'Returned' : RESULT_LABEL[result.kind],
    value: paid ? `+$${formatMoney(result.payout)}` : `−$${formatMoney(result.totalStake)}`,
  };
}

/** What the round paid, as a pill. */
export function Tally({ result, className }: { result: SicBoResult; className?: string }) {
  const { tone, label, value } = tallyOf(result);
  return (
    <span className={cn('sb-tally', `is-${tone}`, className)}>
      <span className="sb-tally-label">{label}</span>
      <span className="sb-tally-value">{value}</span>
    </span>
  );
}

/*
 * The scene is drawn on a 240 × 224 grid (the SVG viewBox); the dice are laid
 * over it in percentages of that grid, so everything scales with the shaker.
 */
const VIEW_W = 240;
const VIEW_H = 224;

/**
 * Where each die rests on the felt (center, in grid units): a shallow arc, the
 * middle one a little further back, spaced so all three results face us in full.
 */
const RESTS = [
  { x: 74, y: 148 },
  { x: 120, y: 136 },
  { x: 166, y: 148 },
];

/** Die edge, as a share of the shaker's width. */
const DIE_SHARE = 0.148;

/** The camera: seen from a little above, so each die shows its top as well as the result facing us. */
const PITCH = -26;
/** The outer dice turn their sides outward, away from the middle one. */
const YAW = [22, -4, -22];

/** How far the faces other than the result darken once a die has landed, so the result stands out. */
const SHADE = 0.42;

/** The dome lifts clean off the dice while the result shows (rising as it fades), and drops back on for the next round. */
const DOME_UP = { y: '-34%', rotate: -4, opacity: 0 };
const DOME_DOWN = { y: '0%', rotate: 0, opacity: 1 };

/** A small seeded random, so each roll's bounces differ but a re-render doesn't change them. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The angle `turns` full turns past `from` that rests where `to` does. */
const ahead = (from: number, to: number, turns: number) => to + 360 * (Math.ceil((from - to) / 360) + turns);

/** The shaker's width in px, following its container. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** The pips of one face of a cube, with the face in shade when it isn't the result. */
function CubeFace({ face, shaded }: { face: SicBoFace; shaded: boolean }) {
  return (
    <>
      <svg viewBox="0 0 24 24" aria-hidden className="size-[90%]">
        {PIPS[face].map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            className={RED_PIPS.has(face) ? 'sb-cube-pip is-red' : 'sb-cube-pip'}
            cx={x}
            cy={y}
            r={pipRadius(face)}
          />
        ))}
      </svg>
      <span
        aria-hidden
        className="absolute inset-0 rounded-[inherit] bg-black transition-opacity duration-300"
        style={{ opacity: shaded ? SHADE : 0 }}
      />
    </>
  );
}

const facesFor = (result: SicBoFace | null) =>
  Object.fromEntries(
    FACES.map((face) => [face, <CubeFace key={face} face={face} shaded={result !== null && result !== face} />]),
  ) as Record<DieValue, ReactNode>;

type Pose = { rollId: number; face: SicBoFace; x: number; y: number; rolled: boolean };

/**
 * One die in the shaker, a real cube: when `rollId` changes it bounces around
 * under the dome, lower and lower, tumbling over and over, and comes to rest on
 * `face`, the three of them one after another. Its shadow on the felt shrinks
 * and fades while it's in the air.
 */
function ShakerDie({ face, rollId, index, size }: { face: SicBoFace; rollId: number; index: number; size: number }) {
  const reduce = useReducedMotion();
  const land = DIE_LANDS_S[index]!;
  const rest = RESTS[index]!;
  // Each roll turns the dice a little differently on the felt.
  const yaw = YAW[index]! + (((rollId * 13 + index * 7) % 15) - 7);
  const [pose, setPose] = useState<Pose>(() => ({ rollId, face, ...DIE_REST[face], rolled: false }));

  // A new roll tumbles a few turns onto the new face; a face set without a roll (restored state) just shows.
  if (pose.rollId !== rollId || pose.face !== face) {
    const to = DIE_REST[face];
    setPose(
      pose.rollId !== rollId
        ? { rollId, face, x: ahead(pose.x, to.x, 3 + index), y: ahead(pose.y, to.y, 4 - (index % 2)), rolled: true }
        : { rollId, face, ...to, rolled: false },
    );
  }

  const hop = useAnimation();
  const shadow = useAnimation();
  const mountedRoll = useRef(rollId);
  useEffect(() => {
    if (rollId === mountedRoll.current || reduce) return;
    const random = seeded(rollId * 31 + index * 17 + 1);
    // Bounces, each lower than the one before; the drift sideways dies down with them.
    const times = [0, 0.12, 0.27, 0.4, 0.54, 0.66, 0.78, 0.89, 1];
    const lift = [0, -1.25, 0, -0.85, 0, -0.48, 0, -0.16, 0];
    const drift = times.map((_, k) =>
      k === 0 || k === times.length - 1 ? 0 : (random() - 0.5) * 1.9 * size * (1 - k / times.length),
    );
    const ease: Easing[] = ['easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'];
    const timing = { duration: land, times, ease };
    void hop.start({
      transform: times.map((_, k) => `translate(${drift[k]!.toFixed(1)}px, ${(lift[k]! * size).toFixed(1)}px)`),
      transition: timing,
    });
    void shadow.start({
      transform: lift.map((l) => `scale(${1 + l * 0.42})`),
      opacity: lift.map((l) => 0.8 + l * 0.5),
      transition: timing,
    });
  }, [rollId, reduce, land, size, index, hop, shadow]);

  // Compared during render, so the shade never stays on for a frame when a roll starts.
  const [landedRoll, setLandedRoll] = useState(rollId);
  const landed = landedRoll === rollId;
  useEffect(() => {
    if (landed) return undefined;
    const t = window.setTimeout(() => setLandedRoll(rollId), reduce ? 0 : land * 1000);
    return () => window.clearTimeout(t);
  }, [landed, rollId, land, reduce]);

  return (
    <div
      className="sb-cube-slot"
      style={
        {
          left: `${(rest.x / VIEW_W) * 100}%`,
          top: `${(rest.y / VIEW_H) * 100}%`,
          width: size,
          height: size,
          // The die further back goes behind the ones in front.
          zIndex: rest.y,
          '--g-perspective': `${size * 6}px`,
        } as CSSProperties
      }
    >
      <motion.span
        aria-hidden
        animate={shadow}
        initial={{ opacity: 0.8 }}
        className="sb-cube-shadow"
        style={{ width: size * 1.15, height: size * 0.34 }}
      />
      <motion.div animate={hop} className="relative">
        <Die3D
          mode="cube"
          size={size}
          value={face}
          faces={facesFor(landed ? face : null)}
          animate={{
            transform: `rotateX(${PITCH}deg) rotateY(${yaw}deg) rotateX(${pose.x}deg) rotateY(${pose.y}deg)`,
            transition: pose.rolled && !reduce ? { duration: land, ease: [0.16, 0.72, 0.3, 1] } : { duration: 0 },
          }}
        />
      </motion.div>
    </div>
  );
}

/** The pedestal: a gold dish with a felt bed, seen from a little above. */
function BaseArt() {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden className="sb-layer">
      <defs>
        <linearGradient id={`${id}-band`} x1="0" x2="1">
          <stop offset="0" className="sb-stop-gold-lo" />
          <stop offset="0.3" className="sb-stop-gold" />
          <stop offset="0.5" className="sb-stop-gold-hi" />
          <stop offset="0.72" className="sb-stop-gold" />
          <stop offset="1" className="sb-stop-gold-lo" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0.2" y1="0" x2="0.5" y2="1">
          <stop offset="0" className="sb-stop-gold-hi" />
          <stop offset="0.55" className="sb-stop-gold" />
          <stop offset="1" className="sb-stop-gold-lo" />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sb-stop-gold-lo" />
          <stop offset="1" className="sb-stop-gold" />
        </linearGradient>
        <radialGradient id={`${id}-felt`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" className="sb-stop-felt-hi" />
          <stop offset="0.7" className="sb-stop-felt" />
          <stop offset="1" className="sb-stop-felt-lo" />
        </radialGradient>
        <linearGradient id={`${id}-lip`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="black" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* The dish's side, a band under the rim. */}
      <path d="M10,166 A110,34 0 0 0 230,166 L230,180 A110,34 0 0 1 10,180 Z" fill={`url(#${id}-band)`} />
      <path d="M10,180 A110,34 0 0 0 230,180" fill="none" stroke="black" strokeOpacity="0.35" strokeWidth="1.5" />
      {/* The rim, its inner wall going down, and the felt it holds. */}
      <ellipse cx="120" cy="166" rx="110" ry="34" fill={`url(#${id}-rim)`} />
      <ellipse cx="120" cy="167" rx="101" ry="30" fill={`url(#${id}-wall)`} />
      <ellipse cx="120" cy="170" rx="97" ry="28" fill={`url(#${id}-felt)`} />
      <ellipse cx="120" cy="170" rx="97" ry="28" fill={`url(#${id}-lip)`} />
      {/* A gold ring marked on the felt. */}
      <ellipse cx="120" cy="171" rx="70" ry="19" fill="none" className="sb-felt-ring" strokeWidth="1" />
      {/* Light catching the rim's front edge. */}
      <path d="M22,172 A110,34 0 0 0 218,172" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="1.2" />
    </svg>
  );
}

/** The glass dome: bright at its edges and rim, a streak of light on its shoulder, a gold knob on top. */
function DomeArt() {
  const id = useId().replace(/:/g, '');
  const dome = 'M30,165 C30,96 64,46 120,46 C176,46 210,96 210,165 A90,27 0 0 1 30,165 Z';
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden className="sb-layer overflow-visible">
      <defs>
        <linearGradient id={`${id}-glass`} x1="0" x2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.26" />
          <stop offset="0.16" stopColor="white" stopOpacity="0.07" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.015" />
          <stop offset="0.84" stopColor="white" stopOpacity="0.07" />
          <stop offset="1" stopColor="white" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-spec`} x1="0" y1="1" x2="0.6" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.55" stopColor="white" stopOpacity="0.8" />
          <stop offset="1" stopColor="white" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" x2="1">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-knob`} cx="0.36" cy="0.3" r="0.75">
          <stop offset="0" className="sb-stop-gold-hi" />
          <stop offset="0.5" className="sb-stop-gold" />
          <stop offset="1" className="sb-stop-gold-lo" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={dome} />
        </clipPath>
      </defs>
      {/* The back of the rim, seen through the glass. */}
      <path d="M30,165 A90,27 0 0 1 210,165" fill="none" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
      <path d={dome} fill={`url(#${id}-glass)`} />
      <path d={dome} fill={`url(#${id}-top)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect className="sb-sheen" x="-70" y="30" width="44" height="190" fill={`url(#${id}-sheen)`} />
      </g>
      <path d={dome} fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="1.3" />
      {/* The front of the rim, where the glass meets the felt. */}
      <path d="M210,165 A90,27 0 0 1 30,165" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="2.2" />
      {/* Light on the glass. */}
      <path d="M48,146 C43,108 62,72 100,56" fill="none" stroke={`url(#${id}-spec)`} strokeWidth="7" strokeLinecap="round" />
      <path d="M186,84 C195,98 199,113 200,128" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" />
      {/* The knob. */}
      <ellipse cx="120" cy="47" rx="17" ry="5" className="sb-fill-gold-lo" />
      <rect x="114" y="36" width="12" height="11" rx="2" fill={`url(#${id}-knob)`} />
      <circle cx="120" cy="31" r="11" fill={`url(#${id}-knob)`} />
      <ellipse cx="116" cy="26.5" rx="4" ry="2.8" fill="white" fillOpacity="0.75" />
    </svg>
  );
}

/** The whole shaker, as the hand shakes it: up, side to side, less and less, then slammed down. */
function useShake(rollId: number, scale: number) {
  const reduce = useReducedMotion();
  const rig = useAnimation();
  const mountedRoll = useRef(rollId);
  useEffect(() => {
    if (rollId === mountedRoll.current || reduce) return;
    // The thump frame sits at `SLAM_S`, where the dice clip stops.
    const times = [0, 0.09, 0.19, 0.29, 0.39, 0.49, 0.59, 0.69, 0.8, SLAM_S / SHAKE_S, 0.94, 1];
    const x = [0, -4, 6, -6, 5, -5, 4, -2, 0.5, 0, 0, 0];
    const y = [0, -16, -11, -17, -10, -15, -9, -12, -4, 2, -1, 0];
    const rotate = [0, -5, 7, -7, 6, -6, 4, -3, 1, 0, 0, 0];
    // It lands with a thump: squashed for a moment.
    const squash = [1, 1, 1, 1, 1, 1, 1, 1, 1, 0.965, 1.01, 1];
    void rig.start({
      transform: times.map(
        (_, k) =>
          `translate(${(x[k]! * scale).toFixed(1)}px, ${(y[k]! * scale).toFixed(1)}px) rotate(${rotate[k]}deg) scale(1, ${squash[k]})`,
      ),
      transition: { duration: SHAKE_S, times, ease: 'easeInOut' },
    });
  }, [rollId, reduce, scale, rig]);
  return rig;
}

/**
 * The shaker in the middle of the board: three dice on a felt bed under a glass
 * dome. It shakes while the round rolls, the dice land on the result one after
 * another, then the dome lifts off and the player's own tally pops up over it
 * for a moment.
 */
export function SicBoShaker({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const dice = useSicBoStore((s) => s.dice);
  const rollId = useSicBoStore((s) => s.rollId);
  const phase = useSicBoStore((s) => s.phase);
  const lastResult = useSicBoStore((s) => s.lastResult);

  const [boxRef, width] = useWidth();
  const dieSize = Math.round((width || 220) * DIE_SHARE);
  const rig = useShake(rollId, (width || 220) / VIEW_W);

  const rolling = phase === 'rolling';
  const lifted = phase === 'result';

  const [poppedRoll, setPoppedRoll] = useState<number | null>(null);
  useEffect(() => {
    if (phase !== 'result' || !lastResult) return undefined;
    const t = window.setTimeout(() => setPoppedRoll(rollId), POPUP_MS);
    return () => window.clearTimeout(t);
  }, [phase, rollId, lastResult]);
  const popup = phase === 'result' && lastResult && poppedRoll !== rollId ? lastResult : null;

  const size = sizeOf(dice);
  // With a bet in the round, the shaker's glow shows the player's result (green won, red lost) instead of the roll's.
  const outcome = lifted && lastResult && lastResult.kind !== 'push' ? (lastResult.kind === 'win' ? 'is-won' : 'is-lost') : null;

  return (
    <div className={cn('sb-shaker-wrap', className)}>
      <div
        ref={boxRef}
        className={cn('sb-shaker', rolling && 'is-rolling', lifted && 'is-open', `is-${size}`, outcome)}
        role="status"
        aria-label={rolling ? 'Rolling' : `Last roll ${diceLabel(dice)}: ${rollLabel(dice)}`}
      >
        <span aria-hidden className="sb-glow" />
        <span aria-hidden className="sb-floor" />
        <motion.div className="sb-rig" animate={rig}>
          <BaseArt />
          {/* A ring of light on the felt as the dome comes off. */}
          {lifted && !reduce ? (
            <motion.span
              key={rollId}
              aria-hidden
              className="sb-reveal"
              initial={{ scale: 0.55, opacity: 0.9 }}
              animate={{ scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
            />
          ) : null}
          <div className="sb-dice">
            {width > 0
              ? dice.map((face, i) => <ShakerDie key={i} face={face} rollId={rollId} index={i} size={dieSize} />)
              : null}
          </div>
          <motion.div
            className="sb-dome"
            initial={false}
            animate={lifted ? DOME_UP : DOME_DOWN}
            transition={
              reduce
                ? { duration: 0 }
                : lifted
                  ? {
                      default: { type: 'spring', stiffness: 150, damping: 15, delay: 0.12 },
                      opacity: { duration: 0.45, ease: 'easeIn', delay: 0.22 },
                    }
                  : {
                      default: { type: 'spring', stiffness: 320, damping: 17 },
                      opacity: { duration: 0.18, ease: 'easeOut' },
                    }
            }
          >
            <DomeArt />
          </motion.div>
        </motion.div>

        {popup ? (
          <motion.div
            key={rollId}
            className="sb-popup"
            initial={{ scale: 0.6, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.25 }}
          >
            <Tally result={popup} />
          </motion.div>
        ) : null}
      </div>

      <div className="sb-shaker-label">
        {phase === 'result' ? (
          <motion.span
            key={rollId}
            initial={{ y: 6, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.15 }}
            className={cn('sb-roll-pill', `is-${size}`)}
          >
            {rollLabel(dice)}
          </motion.span>
        ) : rolling ? (
          <span className="sb-call">No more bets</span>
        ) : (
          <span className="sb-call is-open">Place your bets</span>
        )}
      </div>
    </div>
  );
}
