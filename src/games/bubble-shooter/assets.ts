import bubbleAmber from '../../assets/games/bubble-shooter/images/bubble-amber.svg';
import bubbleBlue from '../../assets/games/bubble-shooter/images/bubble-blue.svg';
import bubbleGreen from '../../assets/games/bubble-shooter/images/bubble-green.svg';
import bubblePurple from '../../assets/games/bubble-shooter/images/bubble-purple.svg';
import crocodileArmLeft from '../../assets/games/bubble-shooter/images/crocodile-arm-left.png';
import crocodileArmRight from '../../assets/games/bubble-shooter/images/crocodile-arm-right.png';
import crocodileAxe from '../../assets/games/bubble-shooter/images/crocodile-axe.png';
import crocodileBody from '../../assets/games/bubble-shooter/images/crocodile-body.png';
import crocodileFistLower from '../../assets/games/bubble-shooter/images/crocodile-fist-lower.png';
import crocodileFistUpper from '../../assets/games/bubble-shooter/images/crocodile-fist-upper.png';
import crocodileHead from '../../assets/games/bubble-shooter/images/crocodile-head.png';
import crocodileLegBack from '../../assets/games/bubble-shooter/images/crocodile-leg-back.png';
import crocodileLegFront from '../../assets/games/bubble-shooter/images/crocodile-leg-front.png';
import crocodileSprites from '../../assets/games/bubble-shooter/images/crocodile-sprites.png';
import jackpotBubble from '../../assets/games/bubble-shooter/images/jackpot-bubble.png';
import mysteryBubble from '../../assets/games/bubble-shooter/images/mystery-bubble.png';
import stoneWallLeft from '../../assets/games/bubble-shooter/images/stone-wall-left.svg';
import stoneWallRight from '../../assets/games/bubble-shooter/images/stone-wall-right.svg';
import wallGlowLeft from '../../assets/games/bubble-shooter/images/wall-glow-left.svg';
import wallGlowRight from '../../assets/games/bubble-shooter/images/wall-glow-right.svg';
import type { BubbleTier } from './types';

/** Every image the game uses, in one place, so a skin or a rebrand swaps them here. */
export const BUBBLE_ART: Record<BubbleTier, string> = {
  green: bubbleGreen,
  amber: bubbleAmber,
  blue: bubbleBlue,
  purple: bubblePurple,
};

export const MYSTERY_BUBBLE = mysteryBubble;
export const JACKPOT_BUBBLE = jackpotBubble;

/** The stone walls either side of the shaft. */
export const STONE_WALL = { left: stoneWallLeft, right: stoneWallRight } as const;
/** Red light off each wall, shown when the croc is angry (it glows from the wall's inner edge). */
export const WALL_GLOW = { left: wallGlowLeft, right: wallGlowRight } as const;

/**
 * The croc: its picture (facing right, axe held up in front) split into
 * layers on one 520 × 409 canvas, so the arms can swing the axe, the axe can
 * fly off on its own, the legs can step and the head can open its jaws. The
 * body keeps the lower jaw, chest and tail; the head is the upper jaw (with
 * its teeth), the eyes and the top of the head. Stacked at rest they are the
 * original picture. Points are in the picture's pixels.
 */
export const CROC_ART = {
  w: 520,
  h: 409,
  layers: {
    body: crocodileBody,
    head: crocodileHead,
    legBack: crocodileLegBack,
    legFront: crocodileLegFront,
    armLeft: crocodileArmLeft,
    armRight: crocodileArmRight,
    fistLower: crocodileFistLower,
    fistUpper: crocodileFistUpper,
    axe: crocodileAxe,
  },
  /** Between its feet: the point it stands on. */
  feet: { x: 192, y: 405 },
  /**
   * The jaws: the head turns back about `hinge` (behind the corner of the
   * mouth) to open them. `line` is the mouth line from the corner to the front
   * of the snout (the top of the lower jaw, and the bottom of the upper jaw at
   * rest); `tip` the front of the lower jaw.
   */
  jaw: {
    hinge: { x: 130, y: 125 },
    line: [
      [146, 124], [158, 122.7], [170, 138.3], [182, 144.9], [194, 148.6], [206, 150.9], [218, 152],
      [230, 153.7], [242, 152.9], [254, 152], [266, 151.1], [278, 149.3], [290, 147.1], [302, 144.3],
      [314, 141.9], [326, 139], [338, 135.7], [350, 132.9], [356, 129.9],
    ],
    tip: { x: 358, y: 131 },
  },
  /** The nostrils, where it snorts steam when it gets cross. */
  nostrils: [
    { x: 318, y: 93 },
    { x: 346, y: 87 },
  ],
  /** The hips each leg swings from as it walks. */
  hips: { back: { x: 122, y: 304 }, front: { x: 266, y: 304 } },
  /** The middle of the axe blade, which chops the bubble. */
  blade: { x: 450, y: 150 },
  /** The middle of the axe, which it spins about when it flies. */
  axeCentre: { x: 380, y: 190 },
  /** Its face, an ellipse: what goes red when it is angry. */
  face: { cx: 218, cy: 110, rx: 161, ry: 119 },
  /** Its eyes: the far one and the near one. */
  eyes: {
    far: { cx: 161, cy: 68.5, rx: 36, ry: 37.5 },
    near: { cx: 252, cy: 49.5, rx: 30, ry: 32.5 },
  },
} as const;

/**
 * How the arms work: the fists and the axe turn together about `pivot`;
 * each forearm turns from its shoulder (and stretches) to stay on its wrist.
 */
export const CROC_RIG = {
  pivot: { x: 265, y: 232 },
  left: { shoulder: { x: 160, y: 230 }, wrist: { x: 244, y: 277 } },
  right: { shoulder: { x: 270, y: 205 }, wrist: { x: 304, y: 230 } },
  /** The upper fist (the right hand): its middle, and the top of it, where it holds the jackpot gift. */
  upperFist: { centre: { x: 330, y: 239 }, top: { x: 331, y: 210 } },
} as const;

/*
 * The sprite atlas the burst dots come from (it also holds an older, pixel
 * croc the game no longer uses). Rects are [x, y, width, height] in its pixels.
 */
export const CROC_SHEET = crocodileSprites;
export const CROC_SHEET_SIZE = { w: 62, h: 237 } as const;

export type SpriteRect = readonly [number, number, number, number];

/** The green dots a popped bubble bursts into, in a ring (other colours are tinted in CSS). */
export const BURST_DROPS: readonly SpriteRect[] = [
  [2, 2, 7, 7],
  [16, 2, 8, 8],
];
