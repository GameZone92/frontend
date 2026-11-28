import type { CSSProperties } from 'react';
import { ROULETTE_ART, type RoulettePiece } from './manifest';

/**
 * Where each piece sits in the scene. The scene is a fixed-ratio box seen from
 * the player's seat: the table fills the bottom half, the enemy sits across it.
 * Every value is a percentage of the scene's width (`left`, `width`) or height
 * (`top`); a piece's height follows from its ratio in the manifest. Art with
 * other proportions is lined up here, without touching the components.
 */
export const SCENE_RATIO = 7 / 5;

/** Room backdrop zoom (the camera is close to the table), and the point it zooms on. */
export const BACKDROP_ZOOM = { scale: 1.25, origin: '50% 35%' };

export interface Placement {
  left: number;
  top: number;
  width: number;
  /** Stacking order inside the scene. */
  z: number;
}

export const SCENE_LAYOUT = {
  enemy: { left: 30, top: 9, width: 40, z: 1 },
  /** Wider than the scene: only its near half is in shot. */
  table: { left: -12, top: 50, width: 124, z: 2 },
  /** Halo behind the lantern glass. */
  lampLight: { left: 11.3, top: 45.7, width: 16, z: 3 },
  lamp: { left: 15, top: 44, width: 8.5, z: 4 },
  coins: { left: 3, top: 61, width: 13, z: 4 },
  gunOnTable: { left: 33, top: 62, width: 28, z: 5 },
  /** Raised beside the enemy's head, muzzle at his temple. */
  gunRaised: { left: 28.3, top: 19.8, width: 18, z: 6 },
  /** Its burst point sits on the raised gun's muzzle. */
  flash: { left: 44.3, top: 14.4, width: 8, z: 7 },
  /** Your arms reach in from the bottom corners, fists resting on the table. */
  handLeft: { left: 2.2, top: 74.4, width: 32, z: 8 },
  handRight: { left: 68.8, top: 77, width: 32, z: 8 },
  /** Top left, clear of the result card (top right). */
  cylinder: { left: 3, top: 6, width: 19, z: 10 },
} satisfies Record<string, Placement>;

/**
 * Blood splatter width, in % of the whole stage (not the scene box): it is
 * centred on the view, over the red vignette, when your own shot fires.
 */
export const BLOOD_SPLATTER_WIDTH = 56;

/**
 * Your turn, after the right hand grips the gun: it drags it across the table
 * towards you (GUN_DRAG), then hand and gun leave the shot downwards (GUN_OUT),
 * raised to your head out of view. The gun keeps its table orientation.
 */
export const GUN_DRAG = { left: 40, top: 71, width: 30 };
export const GUN_OUT = { left: 64, top: 112, width: 34 };
/** Stacking of the gun while your hand carries it (above the resting arms). */
export const GUN_CARRY_Z = 9;

/** Multiplier pill under the coins: its top centre. */
export const COIN_BADGE = { left: 9.5, top: 77 };

export type ScenePlacement = keyof typeof SCENE_LAYOUT;

/** Which art each placement shows (its ratio sizes the box). */
const PLACEMENT_ART: Record<ScenePlacement, RoulettePiece> = {
  enemy: 'enemy',
  table: 'table',
  lampLight: 'lamp-light',
  lamp: 'lamp',
  coins: 'coins',
  gunOnTable: 'revolver-table',
  gunRaised: 'revolver-enemy',
  flash: 'revolver-flash',
  handLeft: 'player-hand-left',
  handRight: 'player-hand-right',
  cylinder: 'revolver-cylinder',
};

const pct = (n: number) => `${n}%`;

/** Box (left / top / width as percentages) of a placement, for animating between placements. */
export function placementBox(p: Pick<Placement, 'left' | 'top' | 'width'>) {
  return { left: pct(p.left), top: pct(p.top), width: pct(p.width) };
}

/** Absolute box of a placement inside the scene. */
export function placementStyle(name: ScenePlacement): CSSProperties {
  const p = SCENE_LAYOUT[name];
  return {
    position: 'absolute',
    ...placementBox(p),
    aspectRatio: String(ROULETTE_ART[PLACEMENT_ART[name]].ratio),
    zIndex: p.z,
  };
}

/*
 * Your right hand on the revolver grip. GUN_GRIP is the grip centre in the
 * `revolver-table` art, HAND_FIST the inside of the curled fingers in the
 * `hand_right` art (both as fractions of the box). HAND_ON_GUN is the arm's
 * width in gun widths; it keeps the arm the same size as when it rests.
 */
export const GUN_GRIP = { x: 0.82, y: 0.6 };
export const HAND_FIST = { x: 0.1, y: 0.12 };
export const HAND_ON_GUN = SCENE_LAYOUT.handRight.width / SCENE_LAYOUT.gunOnTable.width;

/** The arm's box inside the gun's box (percentages of the gun box), fist on the grip. */
export function handInGunBox(): CSSProperties {
  const gunRatio = ROULETTE_ART['revolver-table'].ratio;
  const handRatio = ROULETTE_ART['player-hand-right'].ratio;
  // Hand height in gun heights.
  const handH = (HAND_ON_GUN * gunRatio) / handRatio;
  return {
    position: 'absolute',
    left: pct((GUN_GRIP.x - HAND_ON_GUN * HAND_FIST.x) * 100),
    top: pct((GUN_GRIP.y - handH * HAND_FIST.y) * 100),
    width: pct(HAND_ON_GUN * 100),
    aspectRatio: String(handRatio),
  };
}

/** Scene placement of the arm when its fist grips the gun lying at `gun` (where the reach ends). */
export function handOnGun(gun: Pick<Placement, 'left' | 'top' | 'width'>) {
  const gunH = (gun.width * SCENE_RATIO) / ROULETTE_ART['revolver-table'].ratio;
  const handW = gun.width * HAND_ON_GUN;
  const handH = (handW * SCENE_RATIO) / ROULETTE_ART['player-hand-right'].ratio;
  return {
    left: gun.left + gun.width * GUN_GRIP.x - handW * HAND_FIST.x,
    top: gun.top + gunH * GUN_GRIP.y - handH * HAND_FIST.y,
    width: handW,
  };
}

/**
 * Hole centres of the cylinder art, as fractions of its box: holes sit on a
 * circle of `holeRadius` around the centre, the first one straight up, the
 * rest clockwise every 60°. `holeSize` is a hole's diameter.
 */
export const CYLINDER_GEOMETRY = {
  holeRadius: 0.296,
  holeSize: 0.2,
};

/** Multipliers at which the coin pile steps up to its next frame (the sprite sheet has 7). */
const COIN_STEPS = [1.5, 2, 3, 5, 8, 15];

/** Coin-pile frame for the multiplier on the table: the bigger the multiplier, the bigger the pile. */
export function coinFrameFor(multiplier: number, frames: number): number {
  const steps = COIN_STEPS.filter((step) => multiplier >= step).length;
  return Math.max(0, Math.min(frames - 1, steps));
}
