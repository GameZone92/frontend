import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'framer-motion';
import { cn } from '../../core';
import { CROC_ART, CROC_RIG } from '../assets';
import {
  FIRE,
  JAW,
  LOWER_TEETH,
  SWING,
  TONGUE,
  armTransform,
  armTransformTo,
  fistTransform,
  giftHeldTransform,
  mouthPath,
  onUpperFist,
  originOf,
  raisedArmPath,
  upperFistPose,
} from '../utils/crocRig';
import { AXE_IN_MS, AXE_RETURN_MS, CALM_MS, CELEBRATE_AT, CELEBRATE_MS, CROC_ENTER_MS, FURY_MS, paceOf } from '../utils/timing';

/**
 * `chop`: throws its axe at the bubble from where it stands, feet planted (the
 * axe sticks in it until the result). `happy`: the bubble popped; the axe flies
 * back into its hand, and once the bubble has burst it walks into the hole.
 * `miss`: the bubble knocked the axe off and it fell away; a new axe flies into
 * its hand.
 * `jackpot`: it popped the gift: in the gift's hole its axe gives way to the
 * gift held to its chest; it tosses the gift up over its head, catches it and
 * hugs it.
 */
export type CrocMood = 'idle' | 'chop' | 'happy' | 'miss' | 'jackpot';

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const { layers, face, eyes, nostrils, hips } = CROC_ART;
const VIEW = `0 0 ${CROC_ART.w} ${CROC_ART.h}`;

/** Puffs of the fire stream, each starting a little later and drifting its own way. */
const FIRE_PUFFS = Array.from({ length: 22 }, (_, i) => ({ delay: i * 0.034, drift: ((i * 37) % 13) - 6 }));
/** Sparks thrown out with the fire. */
const EMBERS = Array.from({ length: 9 }, (_, i) => ({ delay: i * 0.083, drift: ((i * 53) % 17) - 8 }));

/** The fire attack: from inside its wide-open jaws, a glow, a stream of flame and a spray of embers. */
function FireBreath() {
  return (
    <span
      aria-hidden
      className="bs-fire"
      style={{ left: pct(FIRE.origin.x / CROC_ART.w), top: pct(FIRE.origin.y / CROC_ART.h), rotate: `${FIRE.heading.toFixed(1)}deg` }}
    >
      <span className="bs-fire-glow" />
      {FIRE_PUFFS.map((p, i) => (
        <span key={i} className="bs-fire-puff" style={{ animationDelay: `${p.delay}s`, '--drift': `${p.drift * 10}%` } as CSSProperties} />
      ))}
      {EMBERS.map((e, i) => (
        <span key={`e${i}`} className="bs-ember" style={{ animationDelay: `${e.delay}s`, '--drift': `${e.drift * 40}%` } as CSSProperties} />
      ))}
    </span>
  );
}

/** Steam snorted out of its nostrils when it gets cross. */
function Steam() {
  return (
    <>
      {nostrils.map((n, i) => (
        <span key={i} aria-hidden className="bs-steam" style={{ left: pct(n.x / CROC_ART.w), top: pct(n.y / CROC_ART.h) }}>
          <span className="bs-steam-puff" />
          <span className="bs-steam-puff is-late" />
        </span>
      ))}
    </>
  );
}


/** Slanted lids and heavy brows over its own eyes (on the head, so they turn with it). */
function AngryFace({ id }: { id: string }) {
  const { far, near } = eyes;
  return (
    <svg aria-hidden className="bs-croc-face" viewBox={VIEW}>
      <defs>
        <clipPath id={`${id}-far`}>
          <ellipse cx={far.cx} cy={far.cy} rx={far.rx} ry={far.ry} />
        </clipPath>
        <clipPath id={`${id}-near`}>
          <ellipse cx={near.cx} cy={near.cy} rx={near.rx} ry={near.ry} />
        </clipPath>
      </defs>
      {/* Lids come down over the tops of the eyes, slanting in towards the middle. */}
      <g className="bs-croc-lids">
        <g clipPath={`url(#${id}-far)`}>
          <path d="M100 0 H220 V79 L100 38 Z" className="bs-lid" />
          <path d="M100 38 L220 79" className="bs-lid-edge" />
        </g>
        <g clipPath={`url(#${id}-near)`}>
          <path d="M205 0 H295 V21 L205 59 Z" className="bs-lid" />
          <path d="M205 59 L295 21" className="bs-lid-edge" />
        </g>
      </g>
      {/* Heavy brows in a V. */}
      <path d="M110 27 L207 61" className="bs-brow" />
      <path d="M210 46 L294 8" className="bs-brow" />
    </svg>
  );
}

/**
 * Above its head, towards the front: a startled "!" on a miss. Nothing shows
 * there while it is angry: its face alone tells it.
 */
function SurpriseMark() {
  return (
    <svg aria-hidden className="bs-croc-marks" viewBox={VIEW}>
      <g transform="translate(330 -4)">
        <text className="bs-surprise-mark" textAnchor="middle" dominantBaseline="middle">!</text>
      </g>
    </svg>
  );
}

/** Jackpot joy over its own face: rosy cheeks and starry eyes (its jaws open in a laugh). */
function JoyFace({ id }: { id: string }) {
  const { far, near } = eyes;
  const star = 'M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z';
  return (
    <svg aria-hidden className="bs-croc-joy" viewBox={VIEW}>
      <defs>
        <filter id={`${id}-blush`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <ellipse cx="140" cy="112" rx="20" ry="12" className="bs-blush" filter={`url(#${id}-blush)`} />
      <ellipse cx="292" cy="108" rx="18" ry="10" className="bs-blush" filter={`url(#${id}-blush)`} />
      {/* Stars in its eyes. */}
      <path d={star} transform={`translate(${far.cx + 14} ${far.cy - 12}) scale(1.1)`} className="bs-eye-star" />
      <path d={star} transform={`translate(${near.cx + 10} ${near.cy - 12})`} className="bs-eye-star is-late" />
    </svg>
  );
}

/** The jackpot gift box: gold with a red ribbon and bow, its base at 0,0 (picture pixels). */
function GiftBox() {
  return (
    <>
      <rect x="-27" y="-37" width="54" height="37" rx="3" className="bs-gift-box" />
      <rect x="-31" y="-48" width="62" height="13" rx="3" className="bs-gift-lid" />
      <rect x="-6" y="-48" width="12" height="48" className="bs-gift-ribbon" />
      <ellipse cx="-12" cy="-54" rx="12" ry="7.5" transform="rotate(-24 -12 -54)" className="bs-gift-bow" />
      <ellipse cx="12" cy="-54" rx="12" ry="7.5" transform="rotate(24 12 -54)" className="bs-gift-bow" />
      <circle cx="0" cy="-50" r="5.5" className="bs-gift-knot" />
      <rect x="-22" y="-32" width="8" height="24" rx="3" className="bs-gift-shine" />
    </>
  );
}

const SPARKLE = 'M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z';

/** How big the jackpot gift is (its box is drawn about 60 picture pixels wide): a big prize, as wide as its chest. */
const GIFT_SCALE = 2.6;

/**
 * The croc, drawn from its layered picture (it faces right; facing left
 * mirrors it about its feet). Its fists and axe swing together about the rig
 * pivot and each forearm follows from its shoulder; its legs step from its
 * hips as it walks; its head turns back about the jaw hinge to open its mouth.
 *
 * It always throws its axe from its own spot, feet planted, never jumping or
 * stepping to a bubble: only its arms and upper body move. The axe leaves its
 * hands at the top of the wind-up (BubbleBoard flies it at the bubble), and
 * its hands are empty until it comes back after a pop, or a new one flies in
 * after a miss. After a pop it walks into the hole once the bubble has burst.
 * `frustrated`: its second miss in a row (a stomp, a snort of steam, a scowl).
 * `angry`: red face, lids down, brows in a V and a growl with its teeth bared
 * (no marks or steam round its head), shaking with rage, and it chops at the fast
 * pace (`fast`). `fuming`: the fit of fury that opens it (jaws wide open,
 * fire); `fury` changes with each fit.
 */
export function Crocodile({
  mood = 'idle',
  facing = 'right',
  angry = false,
  fuming = false,
  fury = 0,
  frustrated = false,
  fast = false,
  entering = false,
  rearmMs,
  swingKey = 0,
  still = false,
  className,
}: {
  mood?: CrocMood;
  facing?: 'left' | 'right';
  angry?: boolean;
  fuming?: boolean;
  fury?: number;
  frustrated?: boolean;
  /** This chop is at the fast (angry) pace. */
  fast?: boolean;
  /** A new map: it is coming down from the top of the game into its gap (stretched as it glides, a squash as it lands). */
  entering?: boolean;
  /** After a miss: ms from the impact until the new axe lands in its hand. */
  rearmMs?: number;
  /** Changes on every chop, so each one swings afresh. */
  swingKey?: number;
  still?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion() || still;
  const pace = paceOf(fast);
  /** The chop whose miss its jaws have already reacted to, so calming down never replays the gasp. */
  const missSeen = useRef<number | null>(null);
  const swing = useMotionValue(0);
  /** How far the right hand is raised (0 to 1): it goes half way up to toss the jackpot gift. */
  const raise = useMotionValue(0);
  /** How high the jackpot gift is tossed over its head (0 in its hands, 1 at the top). */
  const toss = useMotionValue(0);
  /** How far its head is turned back (degrees, negative opens the jaws). */
  const jaw = useMotionValue(0);
  const leftArm = useTransform(swing, (s) => armTransform(CROC_RIG.left, s));
  const fistPose = useTransform([swing, raise], ([s, g]: number[]) => upperFistPose(s!, g!));
  const upperFist = useTransform(fistPose, fistTransform);
  const rightArm = useTransform(fistPose, (p) => armTransformTo(CROC_RIG.right, onUpperFist(CROC_RIG.right.wrist, p)));
  // Raised, the picture's short forearm gives way to a drawn arm that reaches up.
  const rightArmShown = useTransform(raise, [0, 0.06], [1, 0]);
  const raisedArmShown = useTransform(raise, [0, 0.06], [0, 1]);
  const raisedArm = useTransform(fistPose, raisedArmPath);
  const gift = useTransform(toss, giftHeldTransform);
  const mouth = useTransform(jaw, mouthPath);

  // The throw, timed with the board's lean and the thrown axe: a little up as it gets ready, back
  // over its shoulder (the axe leaves its hands at the top), its arms whipped through after the axe
  // as it flies, then easing back to rest while the axe is stuck in the bubble. Angry, it is quicker
  // and winds up further. After a miss its arms jerk back; after a pop they bob with its steps.
  useEffect(() => {
    if (reduce) {
      swing.set(0);
      return undefined;
    }
    const p = paceOf(fast);
    // After a pop: its hands settle while the bubble bursts (the axe flies back into them), then
    // bob with each of its four steps into the hole (lifted a little as a foot swings, down as it sets).
    const walkFrom = p.burst / 1000;
    const walkTotal = walkFrom + p.move / 1000;
    const steps = Array.from({ length: 8 }, (_, i) => (walkFrom + ((i + 1) / 8) * (p.move / 1000)) / walkTotal);
    const release = (p.ready + p.windup) / p.impact;
    const controls =
      mood === 'chop'
        ? animate(swing, [0, SWING.carry, fast ? SWING.windupFast : SWING.windup, SWING.follow, 0], {
            duration: p.impact / 1000,
            times: [0, p.ready / p.impact, release, (p.ready + p.windup + p.strike * 0.6) / p.impact, 1],
            ease: ['easeInOut', 'easeOut', 'easeIn', 'easeInOut'],
          })
        : mood === 'happy' || mood === 'jackpot'
          ? animate(swing, [swing.get(), 0, ...steps.map((_, i) => (i % 2 ? 0 : SWING.walkBob))], {
              duration: walkTotal,
              times: [0, walkFrom / walkTotal, ...steps],
              ease: 'easeInOut',
            })
          : mood === 'miss'
            ? animate(swing, [swing.get(), SWING.recoil, 0], { duration: 0.7, times: [0, 0.3, 1], ease: 'easeOut' })
            : animate(swing, 0, { type: 'spring', stiffness: 170, damping: 17 });
    return () => controls.stop();
  }, [mood, swingKey, reduce, swing, fast]);

  // The fire has the jaws for the whole fit of fury (not at a jackpot): it rears back with them shut
  // tight, throws them wide open (before the fire starts at 20%), holds them open while the fire
  // pours out, then closes them to a growl as the fire dies. It goes on through any chop, pop or
  // walk meanwhile: their jaw moves wait (below), and they never restart it.
  const fireJaw = fuming && mood !== 'jackpot';
  useEffect(() => {
    if (!fireJaw || reduce) return undefined;
    const controls = animate(jaw, [jaw.get(), -1, JAW.roar, JAW.roar + 2, JAW.roar, JAW.roar + 1.5, JAW.growl], {
      duration: FURY_MS / 1000,
      times: [0, 0.1, 0.19, 0.42, 0.6, 0.78, 0.92],
      ease: ['easeOut', 'backOut', 'easeInOut', 'easeInOut', 'easeInOut', 'easeInOut'],
    });
    return () => controls.stop();
  }, [fireJaw, fury, reduce, jaw]);

  // The jaws otherwise: a snap with the blow as it chops, a laugh at the jackpot, a gasp (or a cross
  // chatter) on a miss, a snarling growl with its teeth bared for as long as it stays angry, and
  // closing slowly as it calms down.
  useEffect(() => {
    const rest = angry ? JAW.growl : 0;
    // Its jaws react to a miss once, as it arrives (never again as its anger starts or ends).
    const freshMiss = mood === 'miss' && missSeen.current !== swingKey;
    if (mood === 'miss') missSeen.current = swingKey;
    if (reduce) {
      jaw.set(rest);
      return undefined;
    }
    if (fireJaw) return undefined;
    const p = paceOf(fast);
    let controls: AnimationPlaybackControls;
    if (mood === 'jackpot') {
      // A smile as the gift comes into its hands, its head thrown back with its mouth wide open as it
      // watches the gift fly up (CELEBRATE clock, with the toss), then a happy grin as it hugs it.
      controls = animate(jaw, [jaw.get(), -6, -3, -3, JAW.laugh, JAW.laugh, -3, -5], {
        duration: CELEBRATE_MS / 1000,
        delay: CELEBRATE_AT / 1000,
        times: [0, 0.06, 0.18, 0.28, 0.34, 0.46, 0.56, 1],
      });
    } else if (mood === 'chop') {
      // A grunt with the throw, then its mouth hangs open as it watches the axe stuck in the bubble.
      controls = animate(jaw, [jaw.get(), rest, rest - 4, rest - 7, rest - 6], {
        duration: p.impact / 1000,
        times: [0, p.ready / p.impact, (p.ready + p.windup) / p.impact, p.hit / p.impact, 1],
      });
    } else if (freshMiss && !angry) {
      controls = frustrated
        ? animate(jaw, [jaw.get(), -6, 0, -6, 0, -4, 0], { duration: 0.9 })
        : animate(jaw, [jaw.get(), JAW.gasp, 0], { duration: 0.6, times: [0, 0.2, 1] });
    } else if (angry) {
      // Growling: its jaws snap open and shut on its bared teeth, over and over.
      controls = animate(jaw, [JAW.growl, JAW.growl - 4, JAW.growl + 1, JAW.growl - 3, JAW.growl], {
        duration: 0.7,
        ease: 'easeInOut',
        repeat: Infinity,
      });
    } else if (mood === 'happy') {
      controls = animate(jaw, [jaw.get(), rest - 5, rest], { duration: 0.5 });
    } else {
      // Settling, gently (as it calms down from its anger too).
      controls = animate(jaw, rest, { duration: CALM_MS / 1000, ease: 'easeOut' });
    }
    return () => controls.stop();
  }, [mood, angry, fireJaw, frustrated, swingKey, reduce, jaw, fast]);

  // The jackpot, once it is in the gift's hole (CELEBRATE clock; bs-jackpot-cheer in skin.css keeps
  // to it): the gift pops into its hands, held to its chest; at 30% it tosses it up over its head,
  // its right hand going half way up with the throw and back down for the catch; the gift hangs at
  // the top, falls back into its hands at 54%, and it hugs it until the new map.
  useEffect(() => {
    if (mood !== 'jackpot' || reduce) {
      const controls = [animate(raise, 0, { duration: 0.25 }), animate(toss, 0, { duration: 0.25 })];
      return () => controls.forEach((c) => c.stop());
    }
    const clock = { duration: CELEBRATE_MS / 1000, delay: CELEBRATE_AT / 1000 };
    const controls = [
      animate(raise, [0, 0, 0.5, 0.5, 0, 0], {
        ...clock,
        times: [0, 0.28, 0.33, 0.36, 0.5, 1],
        ease: ['linear', 'easeOut', 'linear', 'easeInOut', 'linear'],
      }),
      animate(toss, [0, 0, 1, 1, 0, 0], {
        ...clock,
        times: [0, 0.3, 0.41, 0.44, 0.54, 1],
        ease: ['linear', 'easeOut', 'linear', 'easeIn', 'linear'],
      }),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [mood, reduce, raise, toss]);

  const faceMask = `radial-gradient(ellipse ${pct(face.rx / CROC_ART.w)} ${pct(face.ry / CROC_ART.h)} at ${pct(face.cx / CROC_ART.w)} ${pct(face.cy / CROC_ART.h)}, #000 72%, transparent 100%)`;
  const rearm = rearmMs ?? pace.miss;

  return (
    <span
      className={cn(
        'bs-croc',
        `is-${mood}`,
        angry && 'is-angry',
        fuming && 'is-fuming',
        frustrated && mood === 'miss' && 'is-frustrated',
        fast && 'is-fast',
        entering && 'is-entering',
        facing === 'left' && 'is-left',
        className,
      )}
      style={
        {
          '--bs-feet': originOf(CROC_ART.feet),
          '--bs-ready': `${pace.ready}ms`,
          '--bs-release': `${pace.ready + pace.windup}ms`,
          '--bs-axe-return': `${AXE_RETURN_MS}ms`,
          '--bs-burst': `${pace.burst}ms`,
          '--bs-move': `${pace.move}ms`,
          '--bs-miss': `${pace.miss}ms`,
          '--bs-axe-back': `${Math.max(0, rearm - AXE_IN_MS)}ms`,
          '--bs-axe-in': `${AXE_IN_MS}ms`,
          '--bs-fury': `${FURY_MS}ms`,
          '--bs-calm': `${CALM_MS}ms`,
          '--bs-celebrate': `${CELEBRATE_MS}ms`,
          '--bs-celebrate-at': `${CELEBRATE_AT}ms`,
          '--bs-enter': `${CROC_ENTER_MS}ms`,
        } as CSSProperties
      }
    >
      <span className="bs-croc-body">
        {/* The fit of fury's lunge has a layer of its own, so it chops and walks right through it. */}
        <span className="bs-croc-fury">
          <span className="bs-croc-pose">
            <span className="bs-croc-shake">
              <span className="bs-croc-gait">
                <img src={layers.body} alt="" draggable={false} className="bs-croc-layer" />
                {/* The same body, turned red and cut to its face (the lower jaw and cheeks): fades in when it gets angry. */}
                <img
                  src={layers.body}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer bs-croc-red"
                  style={{ maskImage: faceMask, WebkitMaskImage: faceMask }}
                />
                <img
                  src={layers.legBack}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer bs-croc-leg is-back"
                  style={{ transformOrigin: originOf(hips.back) }}
                />
                <img
                  src={layers.legFront}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer bs-croc-leg is-front"
                  style={{ transformOrigin: originOf(hips.front) }}
                />
                {/* Inside its mouth, shown as the head turns back: dark, with its tongue and lower teeth. */}
                <svg aria-hidden className="bs-croc-mouth" viewBox={VIEW}>
                  <motion.path d={mouth} className="bs-mouth-inside" />
                  <ellipse
                    cx={TONGUE.cx}
                    cy={TONGUE.cy}
                    rx={TONGUE.rx}
                    ry={TONGUE.ry}
                    transform={`rotate(${TONGUE.rotate} ${TONGUE.cx} ${TONGUE.cy})`}
                    className="bs-mouth-tongue"
                  />
                  <path d={LOWER_TEETH} className="bs-mouth-teeth" />
                </svg>
                {/* The head: the upper jaw with its teeth, the eyes and everything on them, turning back to open the jaws. */}
                <motion.span className="bs-croc-head" style={{ rotate: jaw, transformOrigin: originOf(CROC_ART.jaw.hinge) }}>
                  <img src={layers.head} alt="" draggable={false} className="bs-croc-layer" />
                  <img src={layers.head} alt="" draggable={false} className="bs-croc-layer bs-croc-red is-head" />
                  <AngryFace id={id} />
                  <JoyFace id={id} />
                  {!reduce ? <Steam /> : null}
                  <SurpriseMark />
                </motion.span>
                {/* The jackpot gift, big, with a few sparkles round it: in place of its axe, held to its chest
                    (drawn under its arms and fists, so they hold it), tossed up over its head and caught. */}
                {mood === 'jackpot' && !reduce ? (
                  <svg aria-hidden className="bs-croc-gift" viewBox={VIEW}>
                    <motion.g style={{ transform: gift }}>
                      <g className="bs-gift">
                        <g transform={`scale(${GIFT_SCALE})`}>
                          <GiftBox />
                          <path d={SPARKLE} transform="translate(-40 -58)" className="bs-gift-sparkle" />
                          <path d={SPARKLE} transform="translate(38 -40) scale(0.7)" className="bs-gift-sparkle is-late" />
                          <path d={SPARKLE} transform="translate(-34 -8) scale(0.55)" className="bs-gift-sparkle is-later" />
                        </g>
                      </g>
                    </motion.g>
                  </svg>
                ) : null}
                <motion.img
                  src={layers.armLeft}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer"
                  style={{ transform: leftArm, transformOrigin: originOf(CROC_RIG.left.shoulder) }}
                />
                <motion.img
                  src={layers.armRight}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer"
                  style={{ transform: rightArm, transformOrigin: originOf(CROC_RIG.right.shoulder), opacity: rightArmShown }}
                />
                <motion.svg aria-hidden className="bs-croc-raised" viewBox={VIEW} style={{ opacity: raisedArmShown }}>
                  <motion.path d={raisedArm} className="bs-raised-arm-edge" />
                  <motion.path d={raisedArm} className="bs-raised-arm" />
                </motion.svg>
                {/* The axe and the lower fist turn as one; the upper fist follows the swing too, or tosses the gift. */}
                <motion.span
                  className="bs-croc-grip"
                  style={{ rotate: swing, transformOrigin: originOf(CROC_RIG.pivot) }}
                >
                  <img src={layers.axe} alt="" draggable={false} className="bs-croc-layer bs-croc-axe" />
                  <img src={layers.fistLower} alt="" draggable={false} className="bs-croc-layer" />
                </motion.span>
                <motion.img
                  src={layers.fistUpper}
                  alt=""
                  draggable={false}
                  className="bs-croc-layer"
                  style={{ transform: upperFist, transformOrigin: originOf(CROC_RIG.upperFist.centre) }}
                />
                {/* The fire pours out of its open jaws (one stream per fit of fury). */}
                {fuming && !reduce ? <FireBreath key={fury} /> : null}
              </span>
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
