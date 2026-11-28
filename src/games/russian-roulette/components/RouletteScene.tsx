import { useContext } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { StageLayerContext, cn, formatMultiplier } from '../../core';
import {
  BloodSplatterFallback,
  EnemyFallback,
  FlashFallback,
  HandFallback,
  LampFallback,
  LampLightFallback,
  RevolverFallback,
  StageFallback,
  TableFallback,
} from '../art/fallbacks';
import {
  BACKDROP_ZOOM,
  BLOOD_SPLATTER_WIDTH,
  COIN_BADGE,
  GUN_CARRY_Z,
  GUN_DRAG,
  GUN_OUT,
  SCENE_LAYOUT,
  SCENE_RATIO,
  coinFrameFor,
  handInGunBox,
  handOnGun,
  placementBox,
  placementStyle,
} from '../art/layout';
import { ROULETTE_ART } from '../art/manifest';
import { RouletteArt } from '../art/RouletteArt';
import type { RouletteShot, Shooter, ShotMark } from '../types';
import { RouletteCoins } from './RouletteCoins';
import { RouletteCylinder } from './RouletteCylinder';

/**
 * `ready`: a round is running and it is your move. `settled`: the round is
 * over and its outcome stays on screen.
 */
export type ScenePhase = 'idle' | 'ready' | 'spinning' | 'firing' | 'settled';

export interface RouletteSceneProps {
  phase: ScenePhase;
  bullets: number;
  /** Shots of the round to mark on the cylinder (the one on screen too, once the hammer has fallen). */
  marks: readonly ShotMark[];
  /** The whole cylinder, once the round is over. */
  revealed: readonly boolean[] | null;
  /** The shot on screen; ignored while `idle`. */
  shot: RouletteShot | null;
  rotation: number;
  /** Duration of the spin phase: the cylinder's turn and the shooter taking the gun. */
  spinMs: number;
  onPickBullets?: (bullets: number) => void;
  /** The multiplier on the table (pill under the coins, and the size of the pile). */
  multiplier: number;
  className?: string;
}

/**
 * Room backdrop, as a layer that covers its positioned parent, zoomed in like
 * the rest of the scene. The edge fades into `--g-stage`.
 */
export function RouletteBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ transform: `scale(${BACKDROP_ZOOM.scale})`, transformOrigin: BACKDROP_ZOOM.origin }}>
        <RouletteArt piece="stage" fit="cover" fallback={<StageFallback />} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,var(--g-stage)_100%)]" />
    </div>
  );
}

/**
 * Your turn, as fractions of the spin: the hand reaches the grip by REACH,
 * has dragged the gun towards you by DRAGGED, and is out of view at the end.
 */
const REACH = 0.3;
const DRAGGED = 0.6;
const REST = SCENE_LAYOUT.handRight;
const LEFT = SCENE_LAYOUT.handLeft;
/** How far (in % of the scene height) your arms drop to be out of view. */
const ARMS_OUT = 50;
const GUN = SCENE_LAYOUT.gunOnTable;
const GRIP = handOnGun(GUN);

/** The table scene from your seat: enemy, table, lantern, coins, revolver, your hands and the cylinder. */
export function RouletteScene({
  phase,
  bullets,
  marks,
  revealed,
  shot,
  rotation,
  spinMs,
  onPickBullets,
  multiplier,
  className,
}: RouletteSceneProps) {
  const reduce = useReducedMotion();
  const spinS = spinMs / 1000;
  const live = phase === 'spinning' || phase === 'firing';
  const inRound = live || phase === 'ready';
  const after = phase === 'firing' || phase === 'settled';
  const turn: Shooter = phase !== 'idle' && shot ? shot.shooter : 'player';
  const fired = after && !!shot?.fired;
  const bang = phase === 'firing' && !!shot?.fired;
  const click = phase === 'firing' && !!shot && !shot.fired;
  const enemyLive = live && turn === 'enemy';
  const playerLive = live && turn === 'player';
  const enemyHit = fired && turn === 'enemy';
  // Your shot fired: your arms leave the view and stay out until the next bet.
  const playerHit = fired && turn === 'player';
  // You survived your shot: the arm that left the view comes back.
  const returning = (phase === 'ready' || phase === 'settled') && turn === 'player' && !playerHit;
  const caption = after ? shot : null;
  const captionWon = caption ? (caption.shooter === 'enemy') === caption.fired : false;
  const key = shot?.key ?? 0;
  const coinFrame = coinFrameFor(multiplier, ROULETTE_ART.coins.frames ?? 1);

  return (
    <motion.div
      // `isolate`: the pieces' z-indexes stay inside the scene, so RouletteOverlay always paints above it.
      className={cn('relative isolate w-full select-none [container-type:inline-size]', className)}
      style={{ aspectRatio: String(SCENE_RATIO) }}
      animate={bang && !reduce ? { x: [0, -10, 8, -6, 3, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/*
        Enemy: breathes while waiting. When his shot fires his head snaps to the
        right (away from the gun at his left temple), takes the impact, then he
        collapses.
      */}
      <motion.div
        style={{ ...placementStyle('enemy'), transformOrigin: '50% 100%' }}
        animate={
          enemyHit
            ? reduce
              ? { rotate: -9, x: '0%', y: '7%', filter: 'grayscale(0.6) brightness(0.55)' }
              : {
                  // rest → snap right → hold the impact → collapse
                  rotate: [0, 7, 5, -9],
                  x: ['0%', '5%', '4%', '0%'],
                  y: ['0%', '-1%', '0%', '7%'],
                  filter: [
                    'grayscale(0) brightness(1)',
                    'grayscale(0) brightness(1)',
                    'grayscale(0.2) brightness(0.85)',
                    'grayscale(0.6) brightness(0.55)',
                  ],
                }
            : reduce
              ? { rotate: 0, x: '0%', y: '0%', filter: 'grayscale(0) brightness(1)' }
              : { rotate: 0, x: '0%', y: ['0%', '-0.8%', '0%'], filter: 'grayscale(0) brightness(1)' }
        }
        transition={
          enemyHit
            ? reduce
              ? { duration: 0.3 }
              : { duration: 0.9, times: [0, 0.1, 0.35, 1], ease: ['easeOut', 'easeInOut', 'easeIn'] }
            : { y: { duration: 3, repeat: Infinity, ease: 'easeInOut' }, default: { duration: 0.4 } }
        }
      >
        <RouletteArt
          piece={enemyHit ? 'enemy-loose' : playerHit ? 'enemy-win' : 'enemy'}
          fallback={<EnemyFallback />}
        />
      </motion.div>

      <div style={placementStyle('table')}>
        <RouletteArt piece="table" fallback={<TableFallback />} />
      </div>

      {/* Lantern on the table; its halo flickers and dips on a shot. */}
      <motion.div
        className="mix-blend-screen blur-[6px]"
        style={placementStyle('lampLight')}
        animate={reduce ? { opacity: 0.6 } : { opacity: bang ? [0.9, 0.1, 0.9, 0.3, 0.7] : [0.45, 0.7, 0.5, 0.65, 0.45] }}
        transition={bang ? { duration: 0.7 } : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <RouletteArt piece="lamp-light" fallback={<LampLightFallback />} />
      </motion.div>
      <div style={placementStyle('lamp')}>
        <RouletteArt piece="lamp" fallback={<LampFallback />} />
      </div>

      <motion.div
        style={{ ...placementStyle('coins'), transformOrigin: '50% 100%' }}
        animate={
          caption && phase === 'settled'
            ? captionWon
              ? { scale: [1, 1.18, 1], opacity: 1 }
              : { scale: 1, opacity: 0.45 }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.5 }}
      >
        <RouletteCoins frame={coinFrame} />
      </motion.div>
      <span
        className="absolute z-[5] -translate-x-1/2 rounded-[6px] bg-black/60 px-[1.2cqw] py-[0.5cqw] font-(family-name:--g-font-heading) text-[max(11px,1.9cqw)] font-bold leading-none tabular-nums text-(--g-success)"
        style={{ left: `${COIN_BADGE.left}%`, top: `${COIN_BADGE.top}%` }}
      >
        {formatMultiplier(multiplier)}
      </span>

      {/* Revolver on the table: picked up by whoever shoots. */}
      <motion.div
        style={placementStyle('gunOnTable')}
        animate={{ opacity: live ? 0 : 1, y: enemyLive ? '-30%' : '0%' }}
        transition={{ duration: playerLive ? 0 : 0.3 }}
      >
        <RouletteArt piece="revolver-table" fallback={<RevolverFallback facing="left" />} />
      </motion.div>

      {/* Enemy's turn: the gun at his temple, kicking back when it fires. */}
      <AnimatePresence>
        {enemyLive ? (
          <motion.div
            key={`gun-${key}`}
            style={{ ...placementStyle('gunRaised'), transformOrigin: '20% 90%' }}
            initial={{ opacity: 0, y: '40%', rotate: 8 }}
            animate={
              bang
                ? { opacity: 1, y: '0%', rotate: [0, -14, -4], x: ['0%', '-6%', '-2%'] }
                : click && !reduce
                  ? { opacity: 1, y: '0%', rotate: [0, -2, 0] }
                  : { opacity: 1, y: '0%', rotate: 0 }
            }
            exit={{ opacity: 0, y: '30%', transition: { duration: 0.25 } }}
            transition={{ duration: 0.35 }}
          >
            <RouletteArt piece="revolver-enemy" fallback={<RevolverFallback facing="right" />} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {bang && turn === 'enemy' ? (
          <motion.div
            key={`flash-${key}`}
            style={{ ...placementStyle('flash'), transformOrigin: '15% 54%' }}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.15, 1, 0.9] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, times: [0, 0.2, 0.6, 1] }}
          >
            <RouletteArt piece="revolver-flash" fallback={<FlashFallback />} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/*
        Left arm, fist resting on the table. When your shot fires it twitches
        and drops out of view, and stays out until the next bet.
      */}
      <motion.div
        style={{ ...placementStyle('handLeft'), transformOrigin: '20% 100%' }}
        initial={false}
        animate={
          playerHit
            ? reduce
              ? { top: `${LEFT.top + ARMS_OUT}%`, rotate: 0, x: '0%' }
              : {
                  top: [0, -3, 2, -4, 3, ARMS_OUT].map((d) => `${LEFT.top + d}%`),
                  rotate: [0, -7, 5, -9, 4, 16],
                  x: ['0%', '2%', '-3%', '2%', '-1%', '-8%'],
                }
            : { top: `${LEFT.top}%`, rotate: 0, x: '0%' }
        }
        transition={
          playerHit
            ? reduce
              ? { duration: 0.2 }
              : { duration: 0.6, times: [0, 0.1, 0.2, 0.3, 0.4, 1], ease: ['linear', 'linear', 'linear', 'linear', 'easeIn'] }
            : { duration: 0.5, ease: 'easeOut' }
        }
      >
        <RouletteArt piece="player-hand-left" fallback={<HandFallback side="left" />} />
      </motion.div>
      {/*
        Right arm. On your turn it reaches for the gun grip, then hands over to
        the carried gun below (which has the same arm on it). After a click it
        comes back up into view; after your shot fires it stays out of view
        until the next bet.
      */}
      <motion.div
        style={placementStyle('handRight')}
        initial={false}
        animate={
          playerHit
            ? { left: `${REST.left}%`, width: `${REST.width}%`, top: `${REST.top + ARMS_OUT}%`, opacity: 1 }
            : playerLive
              ? {
                  // From wherever it is (out of view after a death): back to rest, then to the grip.
                  left: [null, `${REST.left}%`, `${GRIP.left}%`],
                  top: [null, `${REST.top}%`, `${GRIP.top}%`],
                  width: [null, `${REST.width}%`, `${GRIP.width}%`],
                  opacity: [1, 1, 0],
                }
              : returning
                ? { left: `${REST.left}%`, width: `${REST.width}%`, top: [`${REST.top + 35}%`, `${REST.top}%`], opacity: 1 }
                : { ...placementBox(REST), opacity: 1 }
        }
        transition={
          playerHit
            ? { duration: 0 }
            : playerLive
              ? {
                  duration: spinS * REACH,
                  times: [0, 0.3, 1],
                  ease: 'easeOut',
                  opacity: { duration: spinS * REACH, times: [0, 0.97, 1] },
                }
              : { duration: 0.5, ease: 'easeOut' }
        }
      >
        <RouletteArt piece="player-hand-right" fallback={<HandFallback side="right" />} />
      </motion.div>

      {/* Your turn: the gun in your fist, dragged across the table towards you, then out of view. */}
      <AnimatePresence>
        {playerLive ? (
          <motion.div
            key={`carry-${key}`}
            style={{
              position: 'absolute',
              aspectRatio: String(ROULETTE_ART['revolver-table'].ratio),
              zIndex: GUN_CARRY_Z,
            }}
            initial={{ ...placementBox(GUN), opacity: 1 }}
            animate={{
              left: [GUN.left, GUN.left, GUN_DRAG.left, GUN_OUT.left].map((n) => `${n}%`),
              top: [GUN.top, GUN.top, GUN_DRAG.top, GUN_OUT.top].map((n) => `${n}%`),
              width: [GUN.width, GUN.width, GUN_DRAG.width, GUN_OUT.width].map((n) => `${n}%`),
              opacity: 1,
            }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: spinS, times: [0, REACH, DRAGGED, 1], ease: 'easeInOut' }}
          >
            <RouletteArt piece="revolver-table" fallback={<RevolverFallback facing="left" />} />
            <motion.div
              style={handInGunBox()}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 1] }}
              transition={{ duration: spinS * REACH, times: [0, 0.97, 1] }}
            >
              <RouletteArt piece="player-hand-right" fallback={<HandFallback side="right" />} />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div style={placementStyle('cylinder')}>
        <RouletteCylinder
          bullets={bullets}
          rotation={rotation}
          spinMs={spinMs}
          marks={marks}
          revealed={revealed}
          preview={!inRound && !revealed && marks.length === 0}
          onPick={onPickBullets}
          disabled={inRound}
          className="w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
        />
      </div>
    </motion.div>
  );
}

/**
 * Effects over the whole view, not just the scene box: the Bang / Click
 * caption and, when your own shot fires, a white flash, the red vignette and
 * the blood splatter. Inside a `FrameStage` it portals into the stage's
 * overlay layer (under the result card), so it covers the full stage; else
 * (the fair frame) it covers its positioned parent.
 */
export function RouletteOverlay({ phase, shot }: Pick<RouletteSceneProps, 'phase' | 'shot'>) {
  const stage = useContext(StageLayerContext);
  const after = phase === 'firing' || phase === 'settled';
  const bang = phase === 'firing' && !!shot?.fired;
  const playerHit = after && !!shot?.fired && shot.shooter === 'player';
  const caption = after ? shot : null;
  const captionWon = caption ? (caption.shooter === 'enemy') === caption.fired : false;
  const key = shot?.key ?? 0;

  // Inside a FrameStage whose layer has not mounted yet: wait one commit.
  if (stage && !stage.layer) return null;

  const overlay = (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [container-type:inline-size]">
      {/* Your shot fired: a white flash, then the view goes red and dark... */}
      <AnimatePresence>
        {bang && shot?.shooter === 'player' ? (
          <motion.div
            key={`white-${key}`}
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.95, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, times: [0, 0.15, 1] }}
          />
        ) : null}
      </AnimatePresence>
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(90,0,0,0.25)_20%,rgba(40,0,0,0.92)_100%)]"
        initial={false}
        animate={{ opacity: playerHit ? (phase === 'firing' ? 1 : 0.75) : 0 }}
        transition={{ duration: playerHit ? 0.5 : 0.3 }}
      />
      {/* ...and blood splatters across the centre of the view, until the next bet. */}
      <AnimatePresence>
        {playerHit ? (
          <motion.div
            key={`blood-${key}`}
            className="absolute left-1/2 top-1/2"
            style={{
              width: `${BLOOD_SPLATTER_WIDTH}%`,
              aspectRatio: String(ROULETTE_ART['blood-splatter'].ratio),
              x: '-50%',
              y: '-50%',
            }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <RouletteArt piece="blood-splatter" fallback={<BloodSplatterFallback />} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {caption ? (
          <motion.span
            key={`caption-${key}`}
            className={cn(
              'absolute left-1/2 top-[calc(var(--g-stage-head,0px)+2%)] whitespace-nowrap font-(family-name:--g-font-heading) font-bold leading-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]',
              caption.fired ? 'text-[9cqw]' : 'text-[6cqw]',
              captionWon ? 'text-(--g-gold)' : caption.fired ? 'text-(--g-danger)' : 'text-(--g-fg)/80',
            )}
            style={{ x: '-50%' }}
            initial={{ opacity: 0, scale: 0.6, y: '20%' }}
            animate={{ opacity: 1, scale: 1, y: '0%' }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          >
            {caption.fired ? 'Bang!' : 'Click'}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
  return stage?.layer ? createPortal(overlay, stage.layer) : overlay;
}
