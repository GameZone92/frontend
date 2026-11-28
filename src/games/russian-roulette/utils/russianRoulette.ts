import { shuffleWith, type FairRandom } from '../../core/fair';
import type { Shooter, ShotMark } from '../types';

/** Chambers in the cylinder. */
export const CHAMBERS = 6;
export const MIN_BULLETS = 1;
export const MAX_BULLETS = CHAMBERS - 1;
export const DEFAULT_BULLETS = 1;

const HOUSE_EDGE = 0.03;

/** Multipliers are floored to the cent, as everywhere in the games kit. */
export function roundMultiplier(n: number): number {
  return Math.floor(n * 100 + 1e-6) / 100;
}

export function clampBullets(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_BULLETS;
  return Math.max(MIN_BULLETS, Math.min(MAX_BULLETS, Math.round(n)));
}

/**
 * The cylinder for a round: `bullets` loaded chambers among six, in firing
 * order. `random` is the round's seeded float source (see core/fair), so the
 * whole round is fixed by the seeds the moment the bet is placed.
 */
export function drawLayout(random: FairRandom, bullets: number): boolean[] {
  const loaded = clampBullets(bullets);
  return shuffleWith(Array.from({ length: CHAMBERS }, (_, i) => i < loaded), random);
}

/**
 * Chance that the next shot fires, after `taken` shots came up empty. Every
 * bullet is still in the cylinder (a round ends the moment one fires), so the
 * risk only grows as chambers are used up.
 */
export function risk(bullets: number, taken: number): number {
  const left = CHAMBERS - taken;
  return left <= 0 ? 1 : Math.min(1, clampBullets(bullets) / left);
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The risk as a reduced fraction ("1/6", "1/2"). */
export function riskLabel(bullets: number, taken: number): string {
  const left = Math.max(1, CHAMBERS - taken);
  const loaded = Math.min(clampBullets(bullets), left);
  const d = gcd(loaded, left);
  return `${loaded / d}/${left / d}`;
}

/** The shots of a round, with what each chamber held. */
export function marksFrom(layout: readonly boolean[], shooters: readonly Shooter[]): ShotMark[] {
  return shooters.map((shooter, i) => ({ shooter, fired: layout[i] ?? false }));
}

/** Shots you took and survived. */
export function survivedCount(shots: readonly ShotMark[]): number {
  return shots.filter((s) => s.shooter === 'player' && !s.fired).length;
}

/**
 * The multiplier banked after `shots`. It only grows when you survive a shot,
 * by 1 ÷ your odds of surviving that shot, so every way of playing returns the
 * same on average. The 3% edge is taken once, on the first survived shot.
 * The enemy surviving changes nothing here (it only raises the risk of your
 * next shot). 1 while you have not survived a shot yet.
 */
export function multiplierOf(bullets: number, shots: readonly ShotMark[]): number {
  let m = 1;
  let survived = 0;
  shots.forEach((s, taken) => {
    if (s.shooter !== 'player' || s.fired) return;
    const odds = 1 - risk(bullets, taken);
    if (odds <= 0) return;
    m = (survived === 0 ? 1 - HOUSE_EDGE : m) / odds;
    survived += 1;
  });
  return m;
}

/** What your first survived shot banks (shown before any shot is fired). */
export function firstMultiplier(bullets: number): number {
  return (1 - HOUSE_EDGE) / (1 - risk(bullets, 0));
}

/** The multiplier on the table, floored to the cent: the first-shot offer until you survive a shot. */
export function offeredMultiplier(bullets: number, shots: readonly ShotMark[]): number {
  return roundMultiplier(
    survivedCount(shots) === 0 ? firstMultiplier(bullets) : multiplierOf(bullets, shots),
  );
}

/**
 * Switch hands the gun to the enemy for one shot. It opens after your own shot
 * (never at the start of a round, and not again right after the enemy
 * survives: you shoot first).
 */
export function canSwitch(shots: readonly ShotMark[]): boolean {
  return shots[shots.length - 1]?.shooter === 'player';
}

/**
 * Who takes the next shot with no choice left to make: once every chamber left
 * is loaded the bang is certain, so the gun passes to the other side from the
 * last shooter (the enemy after you survive, you after he does). `null` while
 * the next shot can still click.
 */
export function forcedShooter(bullets: number, shots: readonly ShotMark[]): Shooter | null {
  const last = shots[shots.length - 1];
  if (!last || risk(bullets, shots.length) < 1) return null;
  return last.shooter === 'player' ? 'enemy' : 'player';
}

/** Full turns the cylinder makes before it stops. */
const SPIN_TURNS = 4;

/**
 * Clockwise cylinder rotation (degrees) that spins on from `from` and stops
 * with `chamber` under the hammer. Chamber k sits k × 60° clockwise of the top.
 */
export function spinRotation(from: number, chamber: number): number {
  const step = 360 / CHAMBERS;
  const base = from + SPIN_TURNS * 360;
  const stop = (((-chamber * step) % 360) + 360) % 360;
  let target = base - (((base % 360) + 360) % 360) + stop;
  if (target < base) target += 360;
  return target;
}

/** Rotation that shows `chamber` under the hammer, without a spin. */
export function restRotation(chamber: number): number {
  return (((-chamber * 360) / CHAMBERS) % 360 + 360) % 360;
}

export function bulletsLabel(bullets: number): string {
  return `${bullets} bullet${bullets === 1 ? '' : 's'}`;
}

export function shotsLabel(shots: number): string {
  return `${shots} shot${shots === 1 ? '' : 's'}`;
}
