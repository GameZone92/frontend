import { CROC_ART, CROC_RIG } from '../assets';
import { CROC_FEET_BELOW, CROC_HEIGHT } from './bubbleShooter';

/*
 * The croc's rig, shared by the croc (which draws it) and the board (which
 * works out where the blade and the axe are, to aim a chop and to throw the
 * axe off on a miss). Points are in the picture's pixels unless they say
 * otherwise; angles are degrees, clockwise, in the picture's own frame (the
 * croc facing right).
 */

export type Point = { x: number; y: number };
export type Facing = 'left' | 'right';

/** The croc's picture, in bubble pitches. */
export const CROC_W = (CROC_HEIGHT * CROC_ART.w) / CROC_ART.h;
const PX = CROC_HEIGHT / CROC_ART.h;

/**
 * The arms' throw: a little up as it gets ready (carry), back over its
 * shoulder (windup: the axe leaves its hands at the top of it), whipped
 * through after the axe (follow), then back to rest. An angry croc winds up
 * further (`windupFast`). After a miss its arms jerk back (recoil); walking,
 * the axe bobs back a little with each step (`walkBob`).
 */
export const SWING = { windup: -40, windupFast: -52, carry: -8, follow: 36, recoil: -22, walkBob: -4 } as const;
/** The upper body leans back for the wind-up and into the throw (about its feet). */
export const LEAN = { back: -7, strike: 9 } as const;

export function rotate(p: Point, about: Point, deg: number): Point {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r), s = Math.sin(r);
  return { x: about.x + (p.x - about.x) * c - (p.y - about.y) * s, y: about.y + (p.x - about.x) * s + (p.y - about.y) * c };
}

/**
 * Where a point of the picture is on the board (in pitches), for a croc whose
 * feet are under `spot`, facing `facing`, its fists swung by `swing` and its
 * body leant by `lean`. `held`: the point moves with the fists (the axe, the
 * blade) rather than with the body.
 */
export function onBoard(p: Point, spot: Point, facing: Facing, { swing = 0, lean = 0, held = false } = {}): Point {
  let q = held && swing ? rotate(p, CROC_RIG.pivot, swing) : p;
  if (lean) q = rotate(q, CROC_ART.feet, lean);
  const dx = (q.x - CROC_ART.feet.x) * PX;
  const dy = (q.y - CROC_ART.feet.y) * PX + CROC_FEET_BELOW;
  return { x: spot.x + (facing === 'right' ? dx : -dx), y: spot.y + dy };
}

/* ---- the thrown axe ------------------------------------------------------------------- */

/** The axe on the board, off the croc: its middle (pitches) and its turn on screen (degrees). */
export interface AxePose {
  at: Point;
  turn: number;
}

/** The axe in its hands, for a croc at `spot` with its fists swung by `swing` and its body leant by `lean`. */
export function heldAxe(spot: Point, facing: Facing, swing = 0, lean = 0): AxePose {
  const sign = facing === 'right' ? 1 : -1;
  return { at: onBoard(CROC_ART.axeCentre, spot, facing, { swing, lean, held: true }), turn: sign * (swing + lean) };
}

/**
 * The thrown axe stuck in a bubble: its blade at `tip`, pointing along `dir`
 * (a unit vector) into the bubble, its handle sticking out back towards the
 * croc. The picture's axe faces right; facing left it is mirrored.
 */
export function axeStuckAt(tip: Point, dir: Point, facing: Facing): AxePose {
  const sign = facing === 'right' ? 1 : -1;
  const arm = {
    x: sign * (CROC_ART.blade.x - CROC_ART.axeCentre.x) * PX,
    y: (CROC_ART.blade.y - CROC_ART.axeCentre.y) * PX,
  };
  const raw = ((Math.atan2(dir.y, dir.x) - Math.atan2(arm.y, arm.x)) * 180) / Math.PI;
  const turn = ((((raw % 360) + 540) % 360) - 180);
  const r = rotate(arm, { x: 0, y: 0 }, turn);
  return { at: { x: tip.x - r.x, y: tip.y - r.y }, turn };
}

/**
 * The CSS transform of a forearm when the fists are swung by `swing`: it turns
 * from its shoulder towards where its wrist went, and stretches or shortens
 * along its length to reach it (the transform origin is the shoulder).
 */
export function armTransform(arm: { shoulder: Point; wrist: Point }, swing: number): string {
  return armTransformTo(arm, rotate(arm.wrist, CROC_RIG.pivot, swing));
}

/* ---- the jaws: the head turns back about the hinge to open them ---------------------------- */

/**
 * How far the head turns back (degrees, negative opens): a growl showing its
 * teeth while angry, a laugh at the jackpot, wide open for the fire.
 */
export const JAW = { growl: -4, gasp: -7, laugh: -9, roar: -16 } as const;

const { hinge, line: MOUTH_LINE, tip: JAW_TIP } = CROC_ART.jaw;
const lowerLine: Point[] = MOUTH_LINE.map(([x, y]) => ({ x, y }));
const f1 = (n: number) => n.toFixed(1);

/** The height of the mouth line (the top of the lower jaw) at `x`, between its points. */
function lineYAt(x: number): number {
  for (let i = 1; i < lowerLine.length; i++) {
    const a = lowerLine[i - 1]!, b = lowerLine[i]!;
    if (x <= b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return lowerLine[lowerLine.length - 1]!.y;
}

/**
 * Inside of the mouth with the jaws `deg` apart: from the hinge along the top
 * of the lower jaw to its tip, up the opening, and back along the bottom of the
 * upper jaw (turned with the head). Closed, it has no area.
 */
export function mouthPath(deg: number): string {
  const upper = lowerLine.map((p) => rotate(p, hinge, deg)).reverse();
  const pts = [hinge, ...lowerLine, JAW_TIP, ...upper];
  return `M${pts.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L')} Z`;
}

/** Its lower teeth, pointing up from the top of the lower jaw (the closed head hides them). */
export const LOWER_TEETH = [196, 232, 268, 304, 334]
  .map((x) => {
    const y = lineYAt(x);
    return `M${f1(x - 7)} ${f1(y + 1)} L${f1(x)} ${f1(y - 13)} L${f1(x + 7)} ${f1(y + 1)} Z`;
  })
  .join(' ');

/** Its tongue, lying on the lower jaw at the back of the mouth (above the jaw line, so the closed head hides it). */
export const TONGUE = { cx: 262, cy: lineYAt(262) - 11, rx: 58, ry: 9, rotate: -4 } as const;

/** Where the fire comes out with the jaws wide open (between their tips, a little inside), and its heading. */
export const FIRE = (() => {
  const upperTip = rotate(lowerLine[lowerLine.length - 1]!, hinge, JAW.roar);
  const lower = JAW_TIP;
  const lowerDir = Math.atan2(lower.y - lowerLine[lowerLine.length - 6]!.y, lower.x - lowerLine[lowerLine.length - 6]!.x);
  const heading = (lowerDir * 180) / Math.PI + JAW.roar / 2;
  return { origin: { x: (upperTip.x + lower.x) / 2 - 14, y: (upperTip.y + lower.y) / 2 + 2 }, heading };
})();

/* ---- the jackpot: it holds the gift to its chest, tosses it up and catches it ------------- */

/**
 * Where the right (upper) fist goes when it is raised all the way (up beside
 * its eyes, past the tip of its snout), and how far it tips back. Tossing the
 * gift, it goes about half way, and comes back down to catch it.
 */
export const RAISE = { fist: { x: 414, y: 16 }, turn: -18 } as const;

/**
 * The jackpot gift, held in both hands against its chest (the base of the box,
 * picture pixels, between its fists), and how high it flies when tossed up
 * over its head.
 */
export const GIFT_HOLD = { x: 300, y: 318, toss: 270 } as const;

/** Where the gift is for a toss of `toss` (0 in its hands, 1 at the top), tipping a little as it flies (SVG transform, picture pixels). */
export function giftHeldTransform(toss: number): string {
  return `translate(${GIFT_HOLD.x}px, ${(GIFT_HOLD.y - GIFT_HOLD.toss * toss).toFixed(1)}px) rotate(${(-14 * toss).toFixed(1)}deg)`;
}

export interface FistPose {
  centre: Point;
  turn: number;
}

/** The upper fist's middle and turn for a swing of the axe and a raise of the hand (0 to 1). */
export function upperFistPose(swing: number, raise: number): FistPose {
  const swung = rotate(CROC_RIG.upperFist.centre, CROC_RIG.pivot, swing);
  return {
    centre: { x: swung.x + (RAISE.fist.x - swung.x) * raise, y: swung.y + (RAISE.fist.y - swung.y) * raise },
    turn: swing + RAISE.turn * raise,
  };
}

/** A point of the upper fist (as drawn at rest) carried along with it. */
export function onUpperFist(p: Point, pose: FistPose): Point {
  const { centre } = CROC_RIG.upperFist;
  const r = rotate(p, centre, pose.turn);
  return { x: r.x + pose.centre.x - centre.x, y: r.y + pose.centre.y - centre.y };
}

/** CSS transform of the upper fist layer (its transform origin is the fist's middle). */
export function fistTransform(pose: FistPose): string {
  const { centre } = CROC_RIG.upperFist;
  const dx = ((pose.centre.x - centre.x) / CROC_ART.w) * 100;
  const dy = ((pose.centre.y - centre.y) / CROC_ART.h) * 100;
  return `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) rotate(${pose.turn.toFixed(2)}deg)`;
}

/**
 * The raised arm, drawn (the picture's forearm is too short to reach up): from
 * the shoulder it goes out in front of the chest, then bends up past the tip of
 * the snout to the wrist, so it never crosses the face. The further the fist
 * has gone up, the wider the bend.
 */
export function raisedArmPath(pose: FistPose): string {
  const s = CROC_RIG.right.shoulder;
  const w = onUpperFist(CROC_RIG.right.wrist, pose);
  const reach = Math.min(1, Math.hypot(w.x - s.x, w.y - s.y) / 220);
  const out = { x: s.x + (w.x - s.x) * 0.9 + 40 * reach, y: s.y + 10 * reach };
  const up = { x: w.x + 30 * reach, y: w.y + (s.y - w.y) * 0.45 };
  const f = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return `M${f(s)} C${f(out)} ${f(up)} ${f(w)}`;
}

/** The forearm transform for a wrist moved to `moved` (see `armTransform`). */
export function armTransformTo(arm: { shoulder: Point; wrist: Point }, moved: Point): string {
  const { shoulder, wrist } = arm;
  const a0 = Math.atan2(wrist.y - shoulder.y, wrist.x - shoulder.x);
  const a1 = Math.atan2(moved.y - shoulder.y, moved.x - shoulder.x);
  const stretch =
    Math.hypot(moved.x - shoulder.x, moved.y - shoulder.y) / Math.hypot(wrist.x - shoulder.x, wrist.y - shoulder.y);
  const along = (a0 * 180) / Math.PI;
  const turn = ((a1 - a0) * 180) / Math.PI;
  return `rotate(${turn.toFixed(2)}deg) rotate(${along.toFixed(2)}deg) scaleX(${stretch.toFixed(3)}) rotate(${(-along).toFixed(2)}deg)`;
}

/** A point of the picture as CSS percentages of the croc's box (for transform origins). */
export const originOf = (p: Point) => `${((p.x / CROC_ART.w) * 100).toFixed(2)}% ${((p.y / CROC_ART.h) * 100).toFixed(2)}%`;
