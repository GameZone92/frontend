import type { FairSeedInfo } from '../../core/fair';
import type { PlinkoDropContext, PlinkoRisk } from '../types';

/** Extra canvas height above the pegs that holds the drop hole. */
export const DROP_SPACE = 56;
/** Clear space between the hole's rim and the top of the first peg row (12 rows and up). */
const HOLE_GAP = 26;
/** Extra gap per row below 12 rows, where the pegs are larger and the board feels tighter. */
const HOLE_GAP_PER_ROW = 3;
/** Width of the ring around the hole. */
export const HOLE_RIM = 1;
/** The hole is drawn as an ellipse this much flatter than a circle. */
export const HOLE_SQUASH = 0.55;
/** Distance above the first peg row where a ball has left the hole and normal physics starts. */
const RELEASE_GAP = 20;

export const TARGET_BOARD_WIDTH = 580;
export const TARGET_BOARD_HEIGHT = 460 + DROP_SPACE;

export const SIDE_PAD = 24;
export const TOP_PAD = 28 + DROP_SPACE;
/** Height at which a ball is fully out of the hole and the pegs take over. */
export const RELEASE_Y = TOP_PAD - RELEASE_GAP;
export const SLOT_HEIGHT = 30;
export const SLOT_TOP_GAP = 10;
export const SLOT_GAP = 4;
export const BOTTOM_PAD = 12;

const BASE_PEG_RADIUS = 4;
const BASE_BALL_RADIUS = 10;
const BASE_GRAVITY = 0.12;
const BASE_JITTER = 0.55;
const BASE_SPACING_X = 38;
const BASE_SPACING_Y = 36;

export const RESTITUTION = 0.55;
export const WALL_RESTITUTION = 0.4;
export const AIR_FRICTION = 0.999;
export const MAX_SPEED = 8;

export interface Peg {
  x: number;
  y: number;
}

export interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
  bet: number;
  rows: number;
  risk: PlinkoRisk;
  settled: boolean;
  released: boolean;
  random: () => number;
  seeds: FairSeedInfo | null;
  roundId?: string;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  backendPath?: ('L' | 'R')[];
  backendSlot?: number;
  backendMultiplier?: number;
  backendPayout?: number;
  serverBalance?: number;
}

export function boardWidth(_rows: number): number {
  return TARGET_BOARD_WIDTH;
}

export function boardHeight(_rows: number): number {
  return TARGET_BOARD_HEIGHT;
}

export function boardCenterX(_rows: number): number {
  return TARGET_BOARD_WIDTH / 2;
}

export function pegSpacingX(rows: number): number {
  return (TARGET_BOARD_WIDTH - 2 * SIDE_PAD) / (rows + 1);
}

export function pegSpacingY(rows: number): number {
  return (
    (TARGET_BOARD_HEIGHT - TOP_PAD - SLOT_TOP_GAP - SLOT_HEIGHT - BOTTOM_PAD) /
    rows
  );
}

export function pegRadius(rows: number): number {
  return BASE_PEG_RADIUS * (pegSpacingX(rows) / BASE_SPACING_X);
}

export function ballRadius(rows: number): number {
  return BASE_BALL_RADIUS * (pegSpacingX(rows) / BASE_SPACING_X);
}

/** Radius of the drop hole: the same as the ball's. */
export function holeRadius(rows: number): number {
  return ballRadius(rows);
}

/** Clear space between the hole's rim and the top of the first peg row. */
export function holeGap(rows: number): number {
  return HOLE_GAP + Math.max(0, 16 - rows) * HOLE_GAP_PER_ROW;
}

/** Centre of the drop hole, placed so the gap down to the first peg row is always `holeGap(rows)`. */
export function holeY(rows: number): number {
  return TOP_PAD - pegRadius(rows) - holeGap(rows) - holeRadius(rows) * HOLE_SQUASH - HOLE_RIM;
}

function gravity(rows: number): number {
  return BASE_GRAVITY * (pegSpacingY(rows) / BASE_SPACING_Y);
}

function collisionJitter(rows: number): number {
  return BASE_JITTER * (pegSpacingX(rows) / BASE_SPACING_X);
}

export function slotsY(rows: number): number {
  return TOP_PAD + rows * pegSpacingY(rows) + SLOT_TOP_GAP;
}

export function slotCenterX(rows: number, i: number): number {
  return boardCenterX(rows) + (i - rows / 2) * pegSpacingX(rows);
}

export function buildPegs(rows: number): Peg[] {
  const pegs: Peg[] = [];
  const cx = boardCenterX(rows);
  const sx = pegSpacingX(rows);
  const sy = pegSpacingY(rows);
  for (let r = 0; r < rows; r++) {
    const count = r + 3;
    const yPos = TOP_PAD + r * sy;
    const leftmost = -((r + 2) / 2) * sx;
    for (let i = 0; i < count; i++) {
      pegs.push({ x: cx + leftmost + i * sx, y: yPos });
    }
  }
  return pegs;
}

interface WallSet {
  leftNX: number;
  leftNY: number;
  rightNX: number;
  rightNY: number;
  leftP0X: number;
  rightP0X: number;
}

function wallNormals(rows: number): WallSet {
  const sx = pegSpacingX(rows);
  const sy = pegSpacingY(rows);
  const L = Math.sqrt((sx / 2) ** 2 + sy ** 2);
  const nxMag = sy / L;
  const ny = sx / (2 * L);
  const cx = boardCenterX(rows);
  return {
    leftNX: nxMag,
    leftNY: ny,
    rightNX: -nxMag,
    rightNY: ny,
    leftP0X: cx - sx,
    rightP0X: cx + sx,
  };
}

let ballIdCounter = 1;

/**
 * A ball at the drop hole. It first falls straight down out of the
 * hole, then bounces through the pegs. Every random number of its fall (release
 * offset, bounce jitter) comes from `random`, so the same seeds always produce
 * the same path and bucket.
 */
export function createBall(
  rows: number,
  bet: number,
  risk: PlinkoRisk,
  ctxOrRandom?: Partial<PlinkoDropContext> | (() => number),
  seedsOrNull: FairSeedInfo | null = null,
): Ball {
  const isFunc = typeof ctxOrRandom === 'function';
  const ctx = isFunc ? undefined : ctxOrRandom;
  const random = isFunc ? ctxOrRandom : (ctx?.random || Math.random);
  const seeds = isFunc ? seedsOrNull : (ctx?.seeds ?? null);
  const cx = boardCenterX(rows);
  const sx = pegSpacingX(rows);
  return {
    id: ballIdCounter++,
    x: cx + (random() - 0.5) * sx * 0.2,
    y: holeY(rows),
    vx: (random() - 0.5) * sx * 0.04,
    vy: 0,
    trail: [],
    bet,
    rows,
    risk,
    settled: false,
    released: false,
    random,
    seeds,
    roundId: ctx?.roundId,
    serverSeed: ctx?.serverSeed,
    serverSeedHash: ctx?.serverSeedHash,
    clientSeed: ctx?.clientSeed,
    nonce: ctx?.nonce,
    backendPath: ctx?.backendPath,
    backendSlot: ctx?.backendSlot,
    backendMultiplier: ctx?.backendMultiplier,
    backendPayout: ctx?.backendPayout,
    serverBalance: ctx?.serverBalance,
  };
}

/** Runs a ball's whole fall without drawing it and returns the bucket it lands in. */
export function simulateDrop(rows: number, random: () => number): number {
  const ball = createBall(rows, 0, 'low', random);
  const pegs = buildPegs(rows);
  for (let i = 0; i < 20000; i += 1) {
    step(ball, pegs);
    const slot = detectSlot(ball, rows);
    if (slot != null) return slot;
  }
  return Math.round(rows / 2);
}

export function step(ball: Ball, pegs: Peg[]): void {
  const r = ball.rows;
  const br = ballRadius(r);
  const pr = pegRadius(r);
  const g = gravity(r);
  const jitter = collisionJitter(r);

  if (!ball.released) {
    // leaving the hole: straight fall, no pegs or funnel walls yet
    ball.vy = Math.min(MAX_SPEED, ball.vy + g);
    ball.y += ball.vy;
    if (ball.y >= RELEASE_Y) ball.released = true;
    ball.trail.unshift({ x: ball.x, y: ball.y });
    if (ball.trail.length > 8) ball.trail.length = 8;
    return;
  }

  ball.vy += g;
  if (ball.vy > MAX_SPEED) ball.vy = MAX_SPEED;
  if (ball.vy < -MAX_SPEED) ball.vy = -MAX_SPEED;
  ball.x += ball.vx;
  ball.y += ball.vy;

  for (const peg of pegs) {
    const dx = ball.x - peg.x;
    const dy = ball.y - peg.y;
    const minDist = br + pr;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const vDotN = ball.vx * nx + ball.vy * ny;
      if (vDotN < 0) {
        ball.vx -= (1 + RESTITUTION) * vDotN * nx;
        ball.vy -= (1 + RESTITUTION) * vDotN * ny;
        ball.vx += (ball.random() - 0.5) * jitter;
      }
      const overlap = minDist - dist;
      ball.x += nx * overlap;
      ball.y += ny * overlap;
    }
  }

  const walls = wallNormals(r);

  {
    const dx = ball.x - walls.leftP0X;
    const dy = ball.y - TOP_PAD;
    const dist = dx * walls.leftNX + dy * walls.leftNY;
    if (dist < br) {
      const overlap = br - dist;
      ball.x += walls.leftNX * overlap;
      ball.y += walls.leftNY * overlap;
      const vDotN = ball.vx * walls.leftNX + ball.vy * walls.leftNY;
      if (vDotN < 0) {
        ball.vx -= (1 + WALL_RESTITUTION) * vDotN * walls.leftNX;
        ball.vy -= (1 + WALL_RESTITUTION) * vDotN * walls.leftNY;
      }
    }
  }

  {
    const dx = ball.x - walls.rightP0X;
    const dy = ball.y - TOP_PAD;
    const dist = dx * walls.rightNX + dy * walls.rightNY;
    if (dist < br) {
      const overlap = br - dist;
      ball.x += walls.rightNX * overlap;
      ball.y += walls.rightNY * overlap;
      const vDotN = ball.vx * walls.rightNX + ball.vy * walls.rightNY;
      if (vDotN < 0) {
        ball.vx -= (1 + WALL_RESTITUTION) * vDotN * walls.rightNX;
        ball.vy -= (1 + WALL_RESTITUTION) * vDotN * walls.rightNY;
      }
    }
  }

  ball.vx *= AIR_FRICTION;

  if (ball.backendPath) {
    const sy = pegSpacingY(r);
    const sx = pegSpacingX(r);
    const cx = boardCenterX(r);
    const collisionDist = ballRadius(r) + pegRadius(r);
    const effectiveY = ball.y + collisionDist;
    const currentRowIndex = Math.floor((effectiveY - TOP_PAD) / sy);
    const targetRow = currentRowIndex + 1;
    
    let kStart = 0;
    for (let i = 0; i < targetRow && i < ball.backendPath.length; i++) {
      kStart += ball.backendPath[i] === 'R' ? 0.5 : -0.5;
    }
    
    let offset = 0;
    if (targetRow < ball.backendPath.length) {
      offset = ball.backendPath[targetRow] === 'R' ? 0.25 : -0.25;
    } else {
      offset = 0; // Target the exact slot center after the last peg
    }
    
    const targetX = cx + (kStart + offset) * sx;
    
    // Smooth spring force towards target gap
    const dxTarget = targetX - ball.x;
    ball.vx += dxTarget * 0.06; 
    ball.vx *= 0.82; // Damping
  }

  ball.trail.unshift({ x: ball.x, y: ball.y });
  if (ball.trail.length > 8) ball.trail.length = 8;
}

export function detectSlot(ball: Ball, rows: number): number | null {
  if (ball.y < slotsY(rows)) return null;
  const cx = boardCenterX(rows);
  const sx = pegSpacingX(rows);
  const idx = Math.round((ball.x - cx) / sx + rows / 2);
  return Math.max(0, Math.min(rows, idx));
}
