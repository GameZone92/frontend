import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  GameAsset,
  GameHeading,
  GameParagraph,
  GroundShadow,
  Orb3D,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
} from '../../core';
import '../skin.css';
import { useLimboStore, ROLL_DURATION_MS } from '../store/limboStore';
import {
  MARKER_COLOR,
  MAX_TARGET,
  MIN_TARGET,
  SLIDER_STEPS,
  scaleToTarget,
  targetToScale,
  winChance,
} from '../utils/limbo';
import { LimboOrb, type OrbTone } from './LimboOrb';

const fmtMult = (n: number) => `${n.toFixed(2)}x`;

/** Gap between the gauge's edges and the rail ends (its px-3), in px. */
const RAIL_INSET = 12;

/** Keyboard moves on the target handle, in controls-slider steps (~1.16% each). */
const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

/** READY / ROLLING / WIN / BUST pill for the stage header. */
export function LimboStatus() {
  const status = useLimboStore((s) => s.status);
  const lastResult = useLimboStore((s) => s.lastResult);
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

/** Glass readout under the gauge. */
function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass g-limbo-tex flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2.5 frame-sm:px-4 frame-sm:py-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="truncate font-(family-name:--g-font-heading) text-(length:--g-text-base) frame-sm:text-(length:--g-text-xl) font-bold tabular-nums leading-none text-(--g-fg)">
        {value}
      </span>
    </div>
  );
}

export function LimboStage() {
  const status = useLimboStore((s) => s.status);
  const target = useLimboStore((s) => s.target);
  const lastRolled = useLimboStore((s) => s.lastRolled);
  const lastResult = useLimboStore((s) => s.lastResult);
  const isRequesting = useLimboStore((s) => s.isRequesting);
  const setTarget = useLimboStore((s) => s.setTarget);

  const [displayMult, setDisplayMult] = useState<number>(lastRolled ?? 1);
  const animRef = useRef<number | null>(null);

  // Dragging the handle (or pressing anywhere on the gauge) sets the target, like
  // the controls slider. Locked while a roll is in flight, same as the controls.
  const gaugeRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const locked = status === 'rolling' || isRequesting;
  const isDragging = dragging && !locked;

  /** Target under the pointer, on the rail's log scale. */
  const targetAt = (clientX: number) => {
    const el = gaugeRef.current;
    if (!el) return target;
    const r = el.getBoundingClientRect();
    const usable = r.width - 2 * RAIL_INSET;
    if (usable <= 0) return target;
    return scaleToTarget((clientX - r.left - RAIL_INSET) / usable);
  };

  /** Target `steps` positions of the controls slider away from the current one. */
  const stepTarget = (steps: number) =>
    scaleToTarget(Math.round(targetToScale(target) * SLIDER_STEPS + steps) / SLIDER_STEPS);

  const [prevStatus, setPrevStatus] = useState(status);
  const [prevLastRolled, setPrevLastRolled] = useState(lastRolled);
  if (prevStatus !== status || prevLastRolled !== lastRolled) {
    setPrevStatus(status);
    setPrevLastRolled(lastRolled);
    if (status !== 'rolling' && lastRolled != null) {
      setDisplayMult(lastRolled);
    }
  }

  useEffect(() => {
    if (status !== 'rolling') return undefined;
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(1, elapsed / ROLL_DURATION_MS);
      const span = 20 * (1 - t * 0.4);
      const preview = 1 + Math.random() * span;
      setDisplayMult(Math.max(1, preview));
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

  const isWin = lastResult?.kind === 'win';
  const idle = status === 'idle' && lastResult == null;
  const rolling = status === 'rolling';

  const orbTone: OrbTone = rolling ? 'rolling' : idle ? 'idle' : isWin ? 'win' : 'loss';
  const numColor = rolling
    ? 'text-(--g-info)'
    : idle
      ? 'text-(--g-fg)/60'
      : isWin
        ? 'text-(--g-success)'
        : 'text-(--g-danger)';

  const text = fmtMult(displayMult);
  const fontSize = text.length <= 5 ? 21 : text.length === 6 ? 18 : text.length === 7 ? 15.5 : 13;

  const subtitle = rolling
    ? 'Crossing the bar…'
    : idle
      ? `Need ≥ ${target.toFixed(2)}x to win`
      : isWin
        ? `Cleared ${target.toFixed(2)}x — paid out`
        : `Below ${target.toFixed(2)}x — busted`;

  // Log scale: 1x .. MAX_TARGET across the rail (shared with the controls slider).
  const pos = (m: number) => targetToScale(m) * 100;
  const targetPos = pos(target);
  const rolledPos = lastRolled != null && !rolling ? pos(lastRolled) : null;
  const chance = winChance(target);

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center">
      <LimboOrb tone={orbTone}>
        <GameHeading
          as="span"
          variant="stage-value"
          className={cn('g-extrude whitespace-nowrap leading-none transition-colors duration-200', numColor)}
          style={{ fontSize: `${fontSize}cqw` }}
        >
          {text}
        </GameHeading>
      </LimboOrb>

      <GameParagraph variant="hint" className="mt-3 frame-sm:mt-5">
        {subtitle}
      </GameParagraph>

      {/* target gauge (an inline-size container: 100cqw = the rail's length) */}
      <div
        ref={gaugeRef}
        className={cn(
          '@container relative mt-7 w-full px-3 pb-5 select-none frame-sm:mt-8 frame-sm:pb-6',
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
        <div className="g-limbo-rail relative h-5 rounded-full bg-(--g-input)">
          <div className="absolute inset-[3px] overflow-hidden rounded-full">
            <div
              className={cn(
                'g-limbo-zone absolute inset-y-0 left-0',
                !isDragging && 'transition-[width] duration-200',
              )}
              style={{ width: `${targetPos}%`, ['--zone' as string]: 'var(--g-danger)' }}
            />
            <div
              className={cn(
                'g-limbo-zone absolute inset-y-0 right-0',
                !isDragging && 'transition-[width] duration-200',
              )}
              style={{ width: `${100 - targetPos}%`, ['--zone' as string]: 'var(--g-success)' }}
            />
          </div>
        </div>

        {/* target handle: draggable, and a keyboard slider (arrows = one slider step,
            Page Up / Down = ten, Home / End = min / max) */}
        <div
          role="slider"
          tabIndex={locked ? -1 : 0}
          aria-label="Target multiplier"
          aria-valuemin={MIN_TARGET}
          aria-valuemax={MAX_TARGET}
          aria-valuenow={target}
          aria-valuetext={`${target.toFixed(2)}x`}
          aria-disabled={locked}
          onKeyDown={(e) => {
            if (locked) return;
            const next =
              e.key === 'Home'
                ? MIN_TARGET
                : e.key === 'End'
                  ? MAX_TARGET
                  : KEY_STEPS[e.key] !== undefined
                    ? stepTarget(KEY_STEPS[e.key])
                    : null;
            if (next === null) return;
            e.preventDefault();
            setTarget(next);
          }}
          className={cn(
            'absolute top-2.5 -translate-x-1/2 -translate-y-1/2 rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-(--g-primary)',
            !isDragging && 'transition-[left] duration-200',
            !locked && !isDragging && 'cursor-grab',
          )}
          style={{ left: `calc(${RAIL_INSET}px + (100% - ${RAIL_INSET * 2}px) * ${targetPos / 100})` }}
        >
          <GameAsset
            slot="limbo-handle"
            data={{ pct: targetPos }}
            className="h-9 w-5"
            fallback={
              <Tile3D
                as="div"
                tone="neutral"
                lift={4}
                radius={8}
                className="g-limbo-handle grid h-9 w-5 place-items-center"
                style={{ ['--tile' as string]: 'var(--g-lh-base)' }}
              >
                <span className="flex gap-0.5">
                  <i className="g-limbo-grip h-3.5 w-px" />
                  <i className="g-limbo-grip h-3.5 w-px" />
                </span>
              </Tile3D>
            }
          />
        </div>

        {/* rolled marker: the ball sits centred on the rail */}
        {rolledPos != null ? (
          <motion.div
            className="pointer-events-none absolute top-2.5 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            initial={{ left: '50%', opacity: 0, y: -12 }}
            animate={{
              left: `calc(12px + (100% - 24px) * ${rolledPos / 100})`,
              opacity: 1,
              y: 0,
            }}
            transition={{
              left: { duration: 0.45, ease: [0.18, 0.84, 0.31, 1] },
              opacity: { duration: 0.25 },
              y: { type: 'spring', damping: 14, stiffness: 220 },
            }}
          >
            <GameAsset
              slot="limbo-marker"
              data={{ color: MARKER_COLOR }}
              className="size-5"
              fallback={
                <>
                  <Orb3D size={20} style={{ ['--orb' as string]: MARKER_COLOR }} />
                  <div className="g-deco">
                    <GroundShadow />
                  </div>
                </>
              }
            />
            {/* Centred over the ball, but slid inwards near 1x / 1000x so a narrow
                (phone) gauge never cuts it off. The ball is 12px + 100cqw·p from
                the gauge's left edge; 100% here is the label's own width. */}
            <span
              className="absolute bottom-full left-1/2 mb-2 whitespace-nowrap rounded-[6px] bg-(--g-fg) px-2 py-0.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-bg) transition-[translate] duration-[450ms] ease-out"
              style={{
                translate: `clamp(calc(-12px - 100cqw * ${rolledPos / 100}), -50%, calc(12px + 100cqw * ${1 - rolledPos / 100} - 100%))`,
              }}
            >
              {fmtMult(lastRolled ?? 1)}
            </span>
          </motion.div>
        ) : null}

        <div className="mt-4 flex justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>1x</span>
          <span>10x</span>
          <span>100x</span>
          <span>1000x</span>
        </div>
      </div>

      <div className="mt-1 flex w-full gap-2 frame-sm:gap-3 frame-sm:px-3">
        <Readout label="Target" value={`${target.toFixed(2)}x`} />
        <Readout label="Win chance" value={`${(chance * 100).toFixed(2)}%`} />
        <Readout label="Last roll" value={lastRolled != null && !rolling ? fmtMult(lastRolled) : '—'} />
      </div>

      <StageResultToast
        show={!!lastResult && status === 'idle'}
        resultKey={`${lastResult?.kind}-${lastResult?.rolled}-${lastResult?.target}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={lastResult ? fmtMult(lastResult.rolled) : undefined}
      />
    </div>
  );
}
