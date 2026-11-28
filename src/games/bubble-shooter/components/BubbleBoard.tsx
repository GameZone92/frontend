import { useState, type CSSProperties } from 'react';
import { motion, useReducedMotion, type Transition } from 'framer-motion';
import { cn } from '../../core';
import { BUBBLE_ART, BURST_DROPS, CROC_ART, JACKPOT_BUBBLE, MYSTERY_BUBBLE, type SpriteRect } from '../assets';
import type { BubbleKind, BubbleMap, BubblePhase, BubbleThrow } from '../types';
import {
  BOARD_H,
  BOARD_W,
  BUBBLE_SIZE,
  CELLS,
  CROC_FEET_BELOW,
  CROC_HEIGHT,
  DIFFICULTIES,
  cellCenter,
  formatBubble,
  kindOf,
  tierOf,
} from '../utils/bubbleShooter';
import {
  CROC_W,
  LEAN,
  SWING,
  axeStuckAt,
  heldAxe,
  originOf,
  type AxePose,
  type Facing,
  type Point,
} from '../utils/crocRig';
import { AXE_RETURN_MS, CELEBRATE_AT, CROC_ENTER_MS, paceOf, type Pace } from '../utils/timing';
import { Crocodile, type CrocMood } from './Crocodile';
import { Sprite } from './Sprite';

const pctX = (x: number) => `${(x / BOARD_W) * 100}%`;
const pctY = (y: number) => `${(y / BOARD_H) * 100}%`;
const at = (p: Point): CSSProperties => ({ left: pctX(p.x), top: pctY(p.y) });

/** One atlas pixel of the burst dots, in pitches. */
const DOT_PX = 1 / 50;

/**
 * Where the croc comes in from at a new map: its spot this far above the top
 * of the board (pitches), so it starts wholly above the bubbles.
 */
const ENTER_FROM_Y = -1.5;

/* ---- the throw ----------------------------------------------------------------- */

/** How far from a bubble's middle the thrown axe's blade sticks in (pitches; its rim is at 0.46). */
const EMBED = 0.3;
/** How far the thrown axe's flight bows upwards (pitches). */
const ARC = 0.3;
/** The stuck axe quivers for this long after it bites into the bubble. */
const QUIVER_MS = 240;

interface Chop {
  facing: Facing;
  /** 1 facing right, -1 facing left: which way "forwards" turns on screen. */
  sign: 1 | -1;
  /** Where the blade bites into the bubble (board): the flash as the result comes in. */
  edge: Point;
  /** The thrown axe as it leaves its hands (at the top of the wind-up), stuck in the bubble, and back in its hands. */
  release: AxePose;
  stuck: AxePose;
  hand: AxePose;
}

/**
 * The throw from a croc at `spot` at the bubble at `target`, fixed as it
 * starts. It always throws from its own spot, feet planted: it never jumps,
 * steps or climbs to reach a bubble, beside it or above it. The axe leaves its
 * hands at the top of its wind-up, back over its shoulder, and flies at the
 * bubble, its blade biting in just inside the rim, pointing at the bubble's
 * middle, the handle sticking out back towards the croc.
 */
function chopFor(spot: Point, target: Point, facing: Facing, fast: boolean): Chop {
  const sign = facing === 'right' ? 1 : -1;
  const windup = fast ? SWING.windupFast : SWING.windup;
  const back = LEAN.back * (fast ? 1.4 : 1);
  const len = Math.hypot(target.x - spot.x, target.y - spot.y) || 1;
  const dir = { x: (target.x - spot.x) / len, y: (target.y - spot.y) / len };
  const edge = { x: target.x - dir.x * EMBED, y: target.y - dir.y * EMBED };
  return {
    facing,
    sign,
    edge,
    release: heldAxe(spot, facing, windup, back),
    stuck: axeStuckAt(edge, dir, facing),
    hand: heldAxe(spot, facing),
  };
}

/** Where the axe's box goes so that its middle is at `x` / `y` on the board (the box is the croc's picture, so the axe layer lines up). */
const axeLeft = (x: number) => pctX(x - (CROC_ART.axeCentre.x / CROC_ART.w) * CROC_W);
const axeTop = (y: number) => pctY(y - (CROC_ART.axeCentre.y / CROC_ART.h) * CROC_HEIGHT);

/**
 * The thrown axe, for one throw. Hidden in its hands until the top of the
 * wind-up, it flies at the bubble along a slight arc, spinning once forwards,
 * bites into it and quivers there while the croc watches, until the result.
 * A pop: it flies back out of the bursting bubble into the croc's hand,
 * spinning back (AXE_RETURN_MS). A miss: the board drops it for a lost axe,
 * knocked off the bubble from where it was stuck.
 */
function ThrownAxe({ chop, pace, popped }: { chop: Chop; pace: Pace; popped: boolean }) {
  const { release, stuck, hand, sign, facing } = chop;
  const total = pace.impact;
  const rel = (pace.ready + pace.windup) / total;
  const hit = pace.hit / total;
  const still = Math.min(1, (pace.hit + QUIVER_MS) / total);
  const mid = { x: (release.at.x + stuck.at.x) / 2, y: (release.at.y + stuck.at.y) / 2 - ARC };
  const spun = stuck.turn + sign * 360;
  const flying = {
    xs: [release.at.x, release.at.x, release.at.x, mid.x, stuck.at.x, stuck.at.x, stuck.at.x, stuck.at.x, stuck.at.x],
    ys: [release.at.y, release.at.y, release.at.y, mid.y, stuck.at.y, stuck.at.y, stuck.at.y, stuck.at.y, stuck.at.y],
    turns: [release.turn, release.turn, release.turn, (release.turn + spun) / 2, spun, spun + 6 * sign, spun - 4 * sign, spun, spun],
    fades: [0, 0, 1, 1, 1, 1, 1, 1, 1],
    times: [0, Math.max(0, rel - 0.001), rel, (rel + hit) / 2, hit, hit + (still - hit) / 3, hit + ((still - hit) * 2) / 3, still, 1],
  };
  const back = { x: (stuck.at.x + hand.at.x) / 2, y: (stuck.at.y + hand.at.y) / 2 - ARC * 0.6 };
  const home = spun - sign * 360 + (hand.turn - stuck.turn);
  const returning = {
    xs: [stuck.at.x, back.x, hand.at.x, hand.at.x],
    ys: [stuck.at.y, back.y, hand.at.y, hand.at.y],
    turns: [spun, (spun + home) / 2, home, home],
    fades: [1, 1, 1, 0],
    times: [0, 0.5, 0.96, 1],
  };
  const path = popped ? returning : flying;
  return (
    <motion.span
      aria-hidden
      className="bs-thrown-axe"
      style={{ width: pctX(CROC_W), aspectRatio: `${CROC_ART.w} / ${CROC_ART.h}`, transformOrigin: originOf(CROC_ART.axeCentre) }}
      initial={{ left: axeLeft(release.at.x), top: axeTop(release.at.y), rotate: release.turn, opacity: 0 }}
      animate={{ left: path.xs.map(axeLeft), top: path.ys.map(axeTop), rotate: path.turns, opacity: path.fades }}
      transition={{
        duration: (popped ? AXE_RETURN_MS : total) / 1000,
        times: path.times,
        ease: popped ? 'easeInOut' : 'linear',
      }}
    >
      <img
        src={CROC_ART.layers.axe}
        alt=""
        draggable={false}
        className="bs-lost-axe-art"
        style={{ transformOrigin: originOf(CROC_ART.axeCentre), scale: facing === 'left' ? '-1 1' : undefined }}
      />
    </motion.span>
  );
}

/* ---- a lost axe ------------------------------------------------------------------ */

interface LostAxe {
  no: number;
  facing: Facing;
  /** The axe's middle and its turn on screen as it is knocked off the bubble it was stuck in. */
  from: Point;
  turn: number;
  /** Which way it flies: away from the bubble, behind the croc. */
  away: 1 | -1;
  /** The centre line of the croc's row: it lands one row below. */
  rowY: number;
}

/** How hard it is flung, and gravity, in pitches and seconds. */
const FLING = { up: 4.2, back: 2.2, gravity: 18 } as const;
/** Vertical distance between rows, in pitches. */
const ROW_STEP = 0.87;

/**
 * A miss: the bubble knocks off the axe stuck in it, which flies backwards
 * and up, spinning, then falls under gravity to land just one row
 * below where the croc stands (on the bubbles there, or the floor of the shaft
 * from the bottom row), bounces once, lies there a moment and fades. It is
 * drawn over the wall and never touches the bubbles.
 */
function FlyingAxe({ axe, onDone }: { axe: LostAxe; onDone: (no: number) => void }) {
  const { from, away } = axe;
  const floor = Math.min(BOARD_H - 0.3, axe.rowY + ROW_STEP);
  const fall = Math.max(0.3, floor - from.y);
  const flight = (FLING.up + Math.sqrt(FLING.up ** 2 + 2 * FLING.gravity * fall)) / FLING.gravity;
  // It flies back as far as the walls let it.
  const landX = Math.min(BOARD_W - 0.45, Math.max(0.45, from.x + away * FLING.back * flight));
  const vx = (landX - from.x) / flight;
  const spin = away * 360 * 3;
  const bounce = 0.26, rest = 0.24, fade = 0.32;
  const total = flight + bounce + rest + fade;
  const xs: number[] = [], ys: number[] = [], turns: number[] = [], times: number[] = [], fades: number[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = (flight * i) / steps;
    xs.push(from.x + vx * t);
    ys.push(from.y - FLING.up * t + 0.5 * FLING.gravity * t * t);
    turns.push(axe.turn + (spin * i) / steps);
    times.push(t / total);
    fades.push(1);
  }
  // A small bounce off the floor, settling a little further round, then it lies still and fades.
  const landed = axe.turn + spin;
  xs.push(landX + vx * 0.05, landX + vx * 0.08, landX + vx * 0.08, landX + vx * 0.08);
  ys.push(floor - 0.24, floor, floor, floor);
  turns.push(landed + away * 18, landed + away * 30, landed + away * 30, landed + away * 30);
  times.push((flight + bounce * 0.45) / total, (flight + bounce) / total, (flight + bounce + rest) / total, 1);
  fades.push(1, 1, 1, 0);
  // The box is the croc's picture, so the axe layer lines up; it turns about the axe's middle.
  return (
    <motion.span
      aria-hidden
      className="bs-lost-axe"
      style={{ width: pctX(CROC_W), aspectRatio: `${CROC_ART.w} / ${CROC_ART.h}`, transformOrigin: originOf(CROC_ART.axeCentre) }}
      initial={{ left: axeLeft(from.x), top: axeTop(from.y), rotate: axe.turn, opacity: 1 }}
      animate={{ left: xs.map(axeLeft), top: ys.map(axeTop), rotate: turns, opacity: fades }}
      transition={{ duration: total, times, ease: 'linear' }}
      onAnimationComplete={() => onDone(axe.no)}
    >
      <img
        src={CROC_ART.layers.axe}
        alt=""
        draggable={false}
        className="bs-lost-axe-art"
        style={{ transformOrigin: originOf(CROC_ART.axeCentre), scale: axe.facing === 'left' ? '-1 1' : undefined }}
      />
    </motion.span>
  );
}

/* ---- the burst ----------------------------------------------------------------- */

/** A ring of dots round a bursting bubble: they start bunched and spread out as they fade. */
const BURST: { rect: SpriteRect; x: number; y: number }[] = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
  return { rect: BURST_DROPS[i % BURST_DROPS.length]!, x: Math.cos(angle), y: Math.sin(angle) };
});

/** The splash of a bubble bursting at `id`, tinted to its colour. Plays once, when it mounts. */
function Burst({ id, kind }: { id: number; kind: BubbleKind }) {
  const tint = kind === 'plain' ? tierOf(CELLS[id]!.row) : kind === 'gift' ? 'gold' : 'mystery';
  // From the bubble's middle out past its rim, in atlas pixels (--bs-u).
  const from = 6;
  const to = 0.56 / DOT_PX;
  return (
    <span aria-hidden className={cn('bs-burst', `is-${tint}`)} style={at(cellCenter(id))}>
      {BURST.map((d, i) => (
        <Sprite
          key={i}
          rect={d.rect}
          at={[-d.rect[2] / 2, -d.rect[3] / 2]}
          className="bs-drop"
          style={
            {
              '--sx': `calc(var(--bs-u) * ${(d.x * from).toFixed(1)})`,
              '--sy': `calc(var(--bs-u) * ${(d.y * from).toFixed(1)})`,
              '--dx': `calc(var(--bs-u) * ${(d.x * to).toFixed(1)})`,
              '--dy': `calc(var(--bs-u) * ${(d.y * to).toFixed(1)})`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

/* ---- the jackpot ----------------------------------------------------------------- */

/** A small, stable random for decoration: the same numbers every render. */
const jitter = (i: number, n: number) => {
  const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** One bubble pitch in container units (the board is 8 pitches wide). */
const PITCH_CQI = 100 / BOARD_W;

/** Gold stars thrown out of the bursting jackpot. */
const JP_STARS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + jitter(i, 1) * 0.4;
  const dist = (0.9 + jitter(i, 2) * 0.9) * PITCH_CQI;
  return { dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist, spin: (jitter(i, 3) * 2 - 1) * 360, size: 2.2 + jitter(i, 4) * 1.6 };
});

/** The jackpot bursting: a golden flash, rings of light and a spray of gold stars, bigger than any other pop. */
function JackpotBurst({ id }: { id: number }) {
  return (
    <span aria-hidden className="bs-jp-burst" style={at(cellCenter(id))}>
      <span className="bs-jp-flash" />
      <span className="bs-jp-ring" />
      <span className="bs-jp-ring is-late" />
      {JP_STARS.map((s, i) => (
        <span
          key={i}
          className="bs-jp-star"
          style={
            {
              '--dx': `${s.dx.toFixed(1)}cqi`,
              '--dy': `${s.dy.toFixed(1)}cqi`,
              '--spin': `${s.spin.toFixed(0)}deg`,
              width: `${s.size.toFixed(1)}cqi`,
              animationDelay: `${(i % 4) * 25}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

const CONFETTI_COLOURS = ['#ffd23f', '#ff8a1f', '#ef4444', '#34d399', '#60a5fa', '#f472b6', '#ffffff', '#facc15'];

/** Above the hole: the confetti bursts out over the croc's head (about where the tossed gift peaks), not over its face. */
const CONFETTI_FROM = -1.1 * PITCH_CQI;

/** The celebration's clock (in s from the impact), which the confetti and sparkles keep to. */
const PARTY_AT = CELEBRATE_AT / 1000;

/** Confetti thrown up and out to both sides of the croc as the gift it tosses reaches the top, fluttering down over the wall. */
const CONFETTI = Array.from({ length: 40 }, (_, i) => {
  const side = (i % 2 ? 1 : -1) * (0.3 + jitter(i, 1) * 0.7);
  return {
    x1: side * (0.5 + jitter(i, 2) * 1.6) * PITCH_CQI,
    up: -(0.6 + jitter(i, 3) * 1.4) * PITCH_CQI,
    x2: side * (1.2 + jitter(i, 4) * 2.6) * PITCH_CQI,
    down: (2.2 + jitter(i, 5) * 3) * PITCH_CQI,
    spin: (jitter(i, 6) * 2 - 1) * 900,
    // The toss peaks 41–44% into the celebration (CELEBRATE_MS 3.2s): 1.15–1.5s in.
    delay: PARTY_AT + 1.15 + jitter(i, 7) * 0.35,
    duration: 1.5 + jitter(i, 8) * 0.5,
    colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length]!,
    w: 1 + jitter(i, 9) * 0.8,
    h: 0.45 + jitter(i, 10) * 0.4,
  };
});

/** Gold sparkles twinkling round the croc while it celebrates. */
const SPARKLES = Array.from({ length: 9 }, (_, i) => {
  const angle = (i / 9) * Math.PI * 2 + 0.3;
  const r = (0.75 + jitter(i, 11) * 0.55) * PITCH_CQI;
  return { x: Math.cos(angle) * r * 1.2, y: Math.sin(angle) * r - 0.55 * PITCH_CQI, delay: PARTY_AT + 0.65 + jitter(i, 12) * 0.9, size: 2 + jitter(i, 13) * 1.8 };
});

/** Confetti and gold sparkles round the croc, celebrating on the jackpot cell. */
function Celebration({ id }: { id: number }) {
  return (
    <span aria-hidden className="bs-celebrate" style={at(cellCenter(id))}>
      {CONFETTI.map((p, i) => (
        <span
          key={i}
          className="bs-confetti"
          style={
            {
              '--x1': `${p.x1.toFixed(1)}cqi`,
              '--up': `${p.up.toFixed(1)}cqi`,
              '--x2': `${p.x2.toFixed(1)}cqi`,
              '--down': `${p.down.toFixed(1)}cqi`,
              '--spin': `${p.spin.toFixed(0)}deg`,
              top: `${CONFETTI_FROM.toFixed(1)}cqi`,
              width: `${p.w.toFixed(2)}cqi`,
              height: `${p.h.toFixed(2)}cqi`,
              background: p.colour,
              animationDelay: `${p.delay.toFixed(2)}s`,
              animationDuration: `${p.duration.toFixed(2)}s`,
            } as CSSProperties
          }
        />
      ))}
      {SPARKLES.map((s, i) => (
        <span
          key={`s${i}`}
          className="bs-sparkle"
          style={{ left: `${s.x.toFixed(1)}cqi`, top: `${s.y.toFixed(1)}cqi`, width: `${s.size.toFixed(1)}cqi`, animationDelay: `${s.delay.toFixed(2)}s` }}
        />
      ))}
    </span>
  );
}

/* ---- the board ----------------------------------------------------------------- */

export interface BubbleBoardProps {
  map: BubbleMap;
  /** The cell the croc stands in (default: the map's starting gap). */
  current?: number;
  /** Cells popped on this map. */
  path?: ReadonlyArray<number>;
  /** Bubbles the croc can chop at: they glow, and the rest dim (with `live`). */
  reachable?: ReadonlyArray<number>;
  /** Picks are taken (a glowing bubble is a button) only with this. */
  onPick?: (id: number) => void;
  onHover?: (id: number | null) => void;
  throwState?: BubbleThrow | null;
  phase?: BubblePhase;
  /** The croc is angry: red face, a growl, shaking with rage, and it chops at the fast pace. */
  angry?: boolean;
  /** Its fit of fury is playing (jaws wide, fire); `fury` changes with each fit. */
  fuming?: boolean;
  fury?: number;
  /** This miss is its second in a row: it gets cross. */
  frustrated?: boolean;
  /** Dim the bubbles out of reach. */
  live?: boolean;
  /** A still picture (cover art): no animations. */
  still?: boolean;
  className?: string;
}

export function BubbleBoard({
  map,
  current,
  path = [],
  reachable = [],
  onPick,
  onHover,
  throwState = null,
  phase = 'idle',
  angry = false,
  fuming = false,
  fury = 0,
  frustrated = false,
  live = false,
  still = false,
  className,
}: BubbleBoardProps) {
  const reduce = useReducedMotion() || still;
  const jackpot = DIFFICULTIES[map.difficulty].jackpot;
  const standOn = current ?? map.start;
  const spot = cellCenter(standOn);
  const result = throwState?.result ?? null;
  // The game resets to a new map (`entering`): the croc's spot remounts and it comes in from the top of
  // the game, gliding down into its starting gap. Not on first show, and only once per new map.
  const [deal, setDeal] = useState({ map, no: 0 });
  if (phase === 'entering' && map !== deal.map) setDeal({ map, no: deal.no + 1 });
  const entering = phase === 'entering' && deal.no > 0 && !reduce;

  // Each throw turns the croc to face its bubble (it keeps facing that way until the next one),
  // and fixes the throw from where the croc stood.
  const [aim, setAim] = useState<{ no: number; facing: Facing; chop: Chop | null }>({
    no: 0,
    facing: 'right',
    chop: null,
  });
  if (throwState && throwState.no !== aim.no) {
    const target = cellCenter(throwState.target);
    const facing: Facing = target.x > spot.x ? 'right' : target.x < spot.x ? 'left' : aim.facing;
    setAim({ no: throwState.no, facing, chop: chopFor(spot, target, facing, throwState.fast) });
  }
  const facing = aim.facing;
  const chop = throwState && aim.no === throwState.no ? aim.chop : null;

  // Axes knocked off a bubble on a miss (from where they were stuck): each flies off and falls on its
  // own, even after the next throw starts.
  const [lost, setLost] = useState<LostAxe[]>([]);
  if (throwState && result && !result.popped && chop && !reduce && !lost.some((a) => a.no === throwState.no)) {
    setLost([
      ...lost,
      {
        no: throwState.no,
        facing: chop.facing,
        from: chop.stuck.at,
        turn: chop.stuck.turn,
        away: chop.sign === 1 ? -1 : 1,
        rowY: spot.y,
      },
    ]);
  }
  const dropLost = (no: number) => setLost((all) => all.filter((a) => a.no !== no));

  const mood: CrocMood =
    phase === 'throwing' ? 'chop' : phase === 'jackpot' ? 'jackpot' : result?.popped ? 'happy' : result ? 'miss' : 'idle';
  // The pace of this throw (an angry croc throws fast); between throws, the pace its next one will have.
  const fast = throwState ? throwState.fast : angry;
  const pace = paceOf(fast);

  // The croc's lean, turning its upper body about its planted feet: it never moves off its spot to
  // throw. It leans back as it winds up, into the throw as the axe leaves its hands, and eases back
  // up while the axe is stuck in the bubble. Angry, it rears back further for a harder throw. After
  // the result it straightens up to idle.
  const lunging = phase === 'throwing' && chop && !reduce;
  const backLean = LEAN.back * (fast ? 1.4 : 1);
  const pose = lunging
    ? { rotate: [0, 0, backLean, LEAN.strike, LEAN.strike * 0.3].map((r) => r * chop.sign) }
    : { rotate: 0 };
  const poseTransition: Transition = lunging
    ? {
        duration: pace.impact / 1000,
        times: [0, pace.ready / pace.impact, (pace.ready + pace.windup) / pace.impact, pace.hit / pace.impact, 1],
        ease: ['easeInOut', 'easeOut', 'easeIn', 'easeOut'],
      }
    : result?.popped
      ? // It straightens up from the blow as the axe follows through.
        { duration: 0.35, ease: 'easeOut' }
      : { type: 'spring', stiffness: 320, damping: 15 };
  // Into the hole once the bubble has burst: it walks there (its legs stride on the same clock, in
  // skin.css), whether the hole is beside it or above it. It never jumps.
  // A gentle sine ease: it sets off softly, keeps an even pace through its strides, and settles in.
  const moveTransition: Transition = reduce
    ? { duration: 0 }
    : { duration: pace.move / 1000, delay: result?.popped ? pace.burst / 1000 : 0, ease: [0.37, 0, 0.63, 1] };
  // Coming in at a new map: from above the top of the board (fading in as it appears), down to its
  // gap, slowing smoothly as it nears it.
  const enterTransition: Transition = {
    duration: CROC_ENTER_MS / 1000,
    ease: [0.25, 0.75, 0.35, 1],
    opacity: { duration: 0.25, ease: 'easeOut' },
  };

  return (
    <div
      role="group"
      aria-label="Bubble board"
      className={cn('bs-board', still && 'is-still', result?.popped && !reduce && 'is-hit', className)}
      style={
        {
          aspectRatio: `${BOARD_W} / ${BOARD_H}`,
          '--bs-u': `calc(${100 / BOARD_W}cqi * ${DOT_PX})`,
        } as CSSProperties
      }
    >
      {CELLS.map(({ id, row }) => {
        const kind = kindOf(map, id);
        // The croc's starting gap never had a bubble; popped cells lost theirs.
        if (id === map.start) {
          return (
            <span key={id} className="bs-cell" style={{ ...at(cellCenter(id)), width: pctX(BUBBLE_SIZE) }}>
              <span aria-hidden className="bs-socket" />
            </span>
          );
        }
        const popped = path.includes(id);
        const targeted = throwState?.target === id;
        const canPick = reachable.includes(id) && !targeted;
        const clickable = canPick && !!onPick;
        const value = kind === 'gift' ? jackpot : map.values[id]!;
        const label = kind === 'mystery' ? 'Mystery bubble' : kind === 'gift' ? `Jackpot ${formatBubble(jackpot)}` : formatBubble(value);
        const classes = cn(
          'bs-bubble',
          `is-${tierOf(row)}`,
          `is-${kind}`,
          canPick && 'is-reachable',
          live && !canPick && !popped && !targeted && 'is-dim',
          popped && 'is-popped',
          targeted && !result && 'is-targeted',
          targeted && result?.popped && 'is-bursting',
          targeted && result && !result.popped && 'is-bonked',
        );
        const art = kind === 'mystery' ? MYSTERY_BUBBLE : kind === 'gift' ? JACKPOT_BUBBLE : BUBBLE_ART[tierOf(row)];
        const body = (
          <>
            <img
              src={art}
              alt=""
              draggable={false}
              className="bs-bubble-art"
              // The special bubbles float; each starts at its own point in the bob so they don't move together.
              style={kind === 'plain' ? undefined : { animationDelay: `${-((id * 0.37) % 1) * 2.6}s` }}
            />
            {kind === 'plain' ? <span className="bs-bubble-value">{formatBubble(value)}</span> : null}
          </>
        );
        return (
          <span
            key={id}
            className="bs-cell"
            style={{
              ...at(cellCenter(id)),
              width: pctX(BUBBLE_SIZE),
              // The bubble being thrown at jolts as the axe bites into it.
              ...(targeted ? ({ '--bs-hit': `${pace.hit}ms` } as CSSProperties) : {}),
            }}
          >
            {/* The hole a popped bubble leaves. */}
            {popped ? <span aria-hidden className="bs-socket" /> : null}
            {clickable ? (
              <button
                type="button"
                className={classes}
                onClick={() => onPick?.(id)}
                onMouseEnter={() => onHover?.(id)}
                onMouseLeave={() => onHover?.(null)}
                onFocus={() => onHover?.(id)}
                onBlur={() => onHover?.(null)}
                aria-label={`Chop ${label}`}
              >
                {body}
              </button>
            ) : (
              <span className={classes} aria-label={label} role="img">
                {body}
              </span>
            )}
          </span>
        );
      })}

      {/* Impact: a flash where the blade meets the bubble, then the ring of dots if it popped. */}
      {throwState && result && chop && !reduce ? (
        <>
          <span
            key={`flash-${throwState.no}`}
            aria-hidden
            className={cn('bs-hit-flash', result.popped && 'is-pop')}
            style={at(chop.edge)}
          />
          {result.popped && throwState.kind === 'gift' ? (
            <JackpotBurst key={`jackpot-${throwState.no}`} id={throwState.target} />
          ) : result.popped ? (
            <Burst key={`burst-${throwState.no}`} id={throwState.target} kind={throwState.kind} />
          ) : null}
        </>
      ) : null}

      {/* The croc: placed by its feet on its spot and chops from it, never moving to; walks into the hole once the
          bubble has burst. A new map remounts it (key), coming in from the top of the game. */}
      <motion.div
        key={deal.no}
        className="bs-croc-spot"
        initial={entering ? { left: pctX(spot.x), top: pctY(ENTER_FROM_Y), opacity: 0 } : false}
        animate={{ left: pctX(spot.x), top: pctY(spot.y), opacity: 1 }}
        transition={entering ? enterTransition : moveTransition}
        style={{
          width: pctX(CROC_W),
          aspectRatio: `${CROC_ART.w} / ${CROC_ART.h}`,
          // Its feet on the spot's CROC_FEET_BELOW line.
          translate: `-${((CROC_ART.feet.x / CROC_ART.w) * 100).toFixed(2)}% ${((CROC_FEET_BELOW / CROC_HEIGHT - CROC_ART.feet.y / CROC_ART.h) * 100).toFixed(2)}%`,
        }}
      >
        <motion.div
          className="bs-croc-lunge"
          initial={false}
          animate={pose}
          transition={poseTransition}
          style={{ transformOrigin: originOf(CROC_ART.feet) }}
        >
          <Crocodile
            mood={mood}
            facing={facing}
            angry={angry && !still}
            fuming={fuming && !still}
            fury={fury}
            frustrated={frustrated && !!result && !result.popped}
            fast={fast}
            entering={entering}
            rearmMs={throwState?.rearmMs}
            swingKey={throwState?.no ?? 0}
            still={still}
          />
        </motion.div>
      </motion.div>

      {/* The thrown axe: in flight and stuck in the bubble until the result, then back into its hand after a pop
          (after a miss it is a lost axe, below). */}
      {throwState && chop && !reduce && (!result || result.popped) ? (
        <ThrownAxe key={`thrown-${throwState.no}`} chop={chop} pace={pace} popped={!!result?.popped} />
      ) : null}

      {lost.map((axe) => (
        <FlyingAxe key={axe.no} axe={axe} onDone={dropLost} />
      ))}

      {phase === 'jackpot' && throwState && !reduce ? <Celebration key={`party-${throwState.no}`} id={throwState.target} /> : null}

    </div>
  );
}
