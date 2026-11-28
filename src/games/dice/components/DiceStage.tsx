import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DIE_REST,
  Die3D,
  GameHeading,
  GameParagraph,
  GameAsset,
  GroundShadow,
  StageResultToast,
  StageStatus,
  Tilt3D,
  Tile3D,
  cn,
  formatMoney,
} from '../../core';
import '../skin.css';
import { useDiceStore, ROLL_DURATION_MS } from '../store/diceStore';
import {
  MAX_TARGET,
  MIN_TARGET,
  clampTarget,
  computeMultiplier,
  winChance,
} from '../utils/dice';
import { DICE_FACES, DIE_SIZE, dieFace } from './DiceFaces';

const fmtRoll = (n: number) => n.toFixed(2);
const fmtPct = (n: number) => `${(n * 100).toFixed(0)}%`;

/** The track's side padding (px-3): the rail, handle and tick labels all span the box inside it. */
const TRACK_INSET = 12;
const TICKS = [0, 25, 50, 75, 100] as const;
/** Handle keys → change in target. */
const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

/** READY / ROLLING / WIN / BUST pill for the stage header. */
export function DiceStatus() {
  const status = useDiceStore((s) => s.status);
  const lastResult = useDiceStore((s) => s.lastResult);
  if (status === 'rolling') {
    return (
      <StageStatus tone="info" live>
        Rolling
      </StageStatus>
    );
  }
  if (lastResult == null) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Bust</StageStatus>
  );
}

/** Glass readout under the track (multiplier / threshold / win chance). */
function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass g-dice-tex flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2.5 frame-sm:px-4 frame-sm:py-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-lg) font-bold tabular-nums leading-none text-(--g-fg) frame-sm:text-(length:--g-text-2xl)">
        {value}
      </span>
    </div>
  );
}

export function DiceStage() {
  const status = useDiceStore((s) => s.status);
  const target = useDiceStore((s) => s.target);
  const mode = useDiceStore((s) => s.mode);
  const lastRoll = useDiceStore((s) => s.lastRoll);
  const lastResult = useDiceStore((s) => s.lastResult);
  const isRequesting = useDiceStore((s) => s.isRequesting);
  const setTarget = useDiceStore((s) => s.setTarget);

  const [displayRoll, setDisplayRoll] = useState<number>(lastRoll ?? 0);
  const animRef = useRef<number | null>(null);

  // Dragging the handle (or pressing anywhere on the track) sets the target, like the
  // controls slider. Locked while a roll is in flight, same as the controls.
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const locked = status === 'rolling' || isRequesting;
  const isDragging = dragging && !locked;

  /** Target under the pointer, snapped to whole numbers so 50 is easy to land on. */
  const targetAt = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return target;
    const r = el.getBoundingClientRect();
    const usable = r.width - 2 * TRACK_INSET;
    if (usable <= 0) return target;
    return clampTarget(Math.round(((clientX - r.left - TRACK_INSET) / usable) * 100));
  };

  const [prevStatus, setPrevStatus] = useState(status);
  const [prevLastRoll, setPrevLastRoll] = useState(lastRoll);
  if (prevStatus !== status || prevLastRoll !== lastRoll) {
    setPrevStatus(status);
    setPrevLastRoll(lastRoll);
    if (status !== 'rolling' && lastRoll != null) {
      setDisplayRoll(lastRoll);
    }
  }

  useEffect(() => {
    if (status !== 'rolling') return undefined;
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / ROLL_DURATION_MS);
      const drift = (Math.random() - 0.5) * 100 * (1 - t * 0.4);
      setDisplayRoll(Math.max(0, Math.min(99.99, 50 + drift)));
      animRef.current = window.requestAnimationFrame(tick);
    };
    animRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (animRef.current != null) {
        window.cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [status]);

  const isRolling = status === 'rolling';
  const isWin = lastResult?.kind === 'win';
  const isOver = mode === 'over';
  const winPct = winChance(target, mode);
  const multiplier = computeMultiplier(target, mode);

  const loseZone = isOver
    ? { left: '0%', width: `${target}%` }
    : { left: `${target}%`, width: `${100 - target}%` };
  const winZone = isOver
    ? { left: `${target}%`, width: `${100 - target}%` }
    : { left: '0%', width: `${target}%` };
  const targetPct = Math.max(0, Math.min(100, target));
  const rollPct =
    lastRoll != null ? Math.max(0, Math.min(100, lastRoll)) : displayRoll;

  const tone = isRolling
    ? 'text-(--g-info)'
    : lastResult == null
      ? 'text-(--g-fg)/55'
      : isWin
        ? 'text-(--g-success)'
        : 'text-(--g-danger)';
  const glow = isRolling
    ? 'var(--g-info)'
    : lastResult == null
      ? 'transparent'
      : isWin
        ? 'var(--g-success)'
        : 'var(--g-danger)';

  return (
    <div className="flex w-full max-w-[680px] flex-col items-center">
      <GameHeading
        as="span"
        variant="stage-value"
        key={`${status}-${lastRoll ?? 'pending'}`}
        className={cn('g-extrude transition-colors duration-200', tone)}
      >
        {fmtRoll(displayRoll)}
      </GameHeading>

      <GameParagraph variant="hint" className="mt-3 frame-sm:mt-5">
        {isRolling
          ? 'Settling on a number…'
          : lastResult == null
            ? `Roll ${isOver ? 'over' : 'under'} ${target.toFixed(2)} to win`
            : isWin
              ? `Cleared ${target.toFixed(2)} — ${fmtPct(winPct)} chance`
              : `Missed ${target.toFixed(2)} — ${fmtPct(winPct)} chance`}
      </GameParagraph>

      <Tilt3D max={4} className="mt-10 w-full frame-sm:mt-14">
        <div
          ref={trackRef}
          className={cn(
            'relative w-full px-3 pb-8 select-none',
            !locked && 'cursor-pointer touch-none',
            isDragging && 'cursor-grabbing',
          )}
          onPointerDown={(e) => {
            if (locked || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            setTarget(targetAt(e.clientX));
          }}
          onPointerMove={(e) => {
            if (isDragging) setTarget(targetAt(e.clientX));
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onLostPointerCapture={() => setDragging(false)}
        >
          {/* recessed rail */}
          <div className="g-dice-rail relative h-6 rounded-full bg-(--g-input)">
            <div className="absolute inset-[3px] overflow-hidden rounded-full">
              <div
                className={cn(
                  'g-dice-zone absolute top-0 h-full',
                  !isDragging && 'transition-[left,width] duration-200',
                )}
                style={{ ...loseZone, ['--zone' as string]: 'var(--g-danger)' }}
              />
              <div
                className={cn(
                  'g-dice-zone absolute top-0 h-full',
                  !isDragging && 'transition-[left,width] duration-200',
                )}
                style={{ ...winZone, ['--zone' as string]: 'var(--g-success)' }}
              />
            </div>
          </div>

          {/* target handle: draggable, and a keyboard slider (arrows ±1, Page Up/Down ±10) */}
          <div
            role="slider"
            tabIndex={locked ? -1 : 0}
            aria-label="Target"
            aria-valuemin={MIN_TARGET}
            aria-valuemax={MAX_TARGET}
            aria-valuenow={target}
            aria-disabled={locked}
            onKeyDown={(e) => {
              if (locked) return;
              const next =
                e.key === 'Home'
                  ? MIN_TARGET
                  : e.key === 'End'
                    ? MAX_TARGET
                    : KEY_STEPS[e.key] !== undefined
                      ? target + KEY_STEPS[e.key]
                      : null;
              if (next === null) return;
              e.preventDefault();
              setTarget(clampTarget(next));
            }}
            className={cn(
              'absolute top-3 -translate-x-1/2 -translate-y-1/2 rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-(--g-primary)',
              !isDragging && 'transition-[left] duration-200',
              !locked && !isDragging && 'cursor-grab',
            )}
            style={{ left: `calc(${TRACK_INSET}px + (100% - ${TRACK_INSET * 2}px) * ${targetPct / 100})` }}
          >
            <GameAsset
              slot="dice-handle"
              data={{ pct: targetPct }}
              className="h-11 w-6"
              fallback={
                <Tile3D
                  as="div"
                  tone="neutral"
                  lift={4}
                  radius={8}
                  className="g-dice-handle grid h-11 w-6 place-items-center"
                  style={{ ['--tile' as string]: 'var(--g-dh-base)' }}
                >
                  <span className="flex gap-0.5">
                    <i className="g-dice-grip h-4 w-px" />
                    <i className="g-dice-grip h-4 w-px" />
                    <i className="g-dice-grip h-4 w-px" />
                  </span>
                </Tile3D>
              }
            />
          </div>

          {/* rolling die */}
          {lastRoll != null || isRolling ? (
            <motion.div
              className="absolute top-3 -translate-x-1/2 -translate-y-1/2"
              initial={{ left: '50%', opacity: 0, y: -16 }}
              animate={{
                left: `calc(12px + (100% - 24px) * ${rollPct / 100})`,
                opacity: 1,
                y: 0,
              }}
              transition={{
                left: {
                  duration: isRolling ? ROLL_DURATION_MS / 1000 : 0.45,
                  ease: [0.18, 0.84, 0.31, 1],
                },
                opacity: { duration: 0.25 },
                y: { type: 'spring', damping: 14, stiffness: 220 },
              }}
            >
              <div className="relative flex flex-col items-center">
                <span className="absolute -top-9 whitespace-nowrap rounded-[6px] bg-(--g-fg) px-2 py-0.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-bg)">
                  {fmtRoll(lastRoll ?? displayRoll)}
                </span>
                <div
                  className="g-halo relative"
                  style={{ ['--halo' as string]: glow }}
                >
                  <Die3D
                    size={DIE_SIZE}
                    faces={DICE_FACES}
                    value={dieFace(lastRoll ?? displayRoll)}
                    animate={
                      isRolling
                        ? { rotateX: [0, 360, 720], rotateY: [0, 540, 1080] }
                        : { rotateX: DIE_REST[dieFace(lastRoll ?? 0)].x - 18, rotateY: DIE_REST[dieFace(lastRoll ?? 0)].y + 24 }
                    }
                    transition={
                      isRolling
                        ? { duration: 0.7, ease: 'linear', repeat: Infinity }
                        : { duration: 0.5, ease: 'easeOut' }
                    }
                  />
                  <div className="g-deco">
                    <GroundShadow />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}

          {/*
            Tick labels, each centred on its own spot on the rail, the same way the handle is
            placed. (A justify-between row put "50" off centre, since "0" and "100" differ in width.)
          */}
          <div className="relative mt-3 h-4 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
            {TICKS.map((t) => (
              <span key={t} className="absolute top-0 -translate-x-1/2" style={{ left: `${t}%` }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </Tilt3D>

      <div className="mt-2 flex w-full gap-2 frame-sm:gap-3 frame-sm:px-3">
        <Readout label="Multiplier" value={`${multiplier.toFixed(2)}x`} />
        <Readout label={isOver ? 'Roll over' : 'Roll under'} value={target.toFixed(2)} />
        <Readout label="Win chance" value={`${(winPct * 100).toFixed(2)}%`} />
      </div>

      <StageResultToast
        show={!!lastResult && status === 'idle'}
        resultKey={`${lastResult?.kind}-${lastResult?.roll}-${lastResult?.target}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `${lastResult?.multiplier.toFixed(2)}x` : undefined}
      />
    </div>
  );
}
