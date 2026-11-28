import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from 'framer-motion';
import { formatMoney, formatMultiplier } from '@shared/utils/format';
import { useDoubleStore } from '../store/doubleStore';
import { colorLabel, TILE_SEQUENCE } from '../utils/double';
import { DoubleTile } from './DoubleTile';

const TILE_SIZE = 80;
const TILE_GAP = 8;
const TILE_SLOT = TILE_SIZE + TILE_GAP;
const STRIP_CYCLES = 12;
const SPIN_CYCLES = 7;
const SPIN_DURATION_S = 3.5;
const SPIN_EASE = [0.18, 0.84, 0.31, 1] as const;

const CYCLE_WIDTH = TILE_SEQUENCE.length * TILE_SLOT;
const STRIP_WIDTH = STRIP_CYCLES * CYCLE_WIDTH;

export function DoubleBoard() {
  const status = useDoubleStore((s) => s.status);
  const rolledNumber = useDoubleStore((s) => s.rolledNumber);
  const rollKey = useDoubleStore((s) => s.rollKey);
  const lockedColor = useDoubleStore((s) => s.lockedColor);
  const lastResult = useDoubleStore((s) => s.lastResult);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(700);
  const x = useMotionValue(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.offsetWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (status !== 'rolling' || rolledNumber === null) return;

    const current = x.get();
    const wrap = current % CYCLE_WIDTH;
    const normalized = wrap > 0 ? wrap - CYCLE_WIDTH : wrap;
    x.set(normalized);

    const seqIdx = TILE_SEQUENCE.indexOf(rolledNumber);
    const absoluteIdx = SPIN_CYCLES * TILE_SEQUENCE.length + seqIdx;
    const tileCenter = absoluteIdx * TILE_SLOT + TILE_SLOT / 2;
    const jitter = (Math.random() - 0.5) * TILE_SIZE * 0.6;
    const target = containerWidth / 2 - tileCenter + jitter;

    const controls = animate(x, target, {
      duration: SPIN_DURATION_S,
      ease: SPIN_EASE,
    });
    return () => controls.stop();
  }, [rollKey, containerWidth, status, rolledNumber, x]);

  const isRolling = status === 'rolling';
  const isResolved = status === 'resolved';
  const showResult = isResolved && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const subtitle = isRolling
    ? `Carousel locked on ${colorLabel(lockedColor ?? 'red')} — watch the strip…`
    : showResult && lastResult
      ? isWin
        ? `${colorLabel(lastResult.rolledColor)} ${lastResult.rolledNumber} hit — won $${formatMoney(lastResult.amount)} at ${formatMultiplier(lastResult.multiplier)}`
        : `Landed on ${colorLabel(lastResult.rolledColor)} ${lastResult.rolledNumber} — you picked ${colorLabel(lastResult.pickColor)}`
      : 'Pick a colour and place a bet — the strip will spin and land on one tile';

  return (
    <div className="relative flex w-full flex-col items-center justify-center rounded-3xl glass shadow-card p-5 frame-sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />

      <span
        className={[
          'mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-2xs font-bold uppercase tracking-[0.06em] backdrop-blur',
          isRolling
            ? 'text-accent-red'
            : isResolved
              ? isWin
                ? 'text-accent-green'
                : 'text-accent-red'
              : 'text-white/70',
        ].join(' ')}
      >
        {isRolling
          ? 'ROLLING'
          : isResolved
            ? isWin
              ? 'WIN'
              : 'MISS'
            : 'READY'}
      </span>

      <div
        ref={containerRef}
        className="relative w-full max-w-[760px] overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-b from-bg-900/60 via-bg-800/40 to-bg-900/60"
        style={{ height: TILE_SIZE + 56 }}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-bg-900 via-bg-900/85 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-bg-900 via-bg-900/85 to-transparent" />

        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 -translate-x-1/2">
          <span className="absolute left-1/2 top-2 -translate-x-1/2">
            <svg
              viewBox="0 0 12 8"
              className="h-2.5 w-3 text-accent-yellow drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]"
              fill="currentColor"
            >
              <path d="M0 0h12L6 8z" />
            </svg>
          </span>
          <span className="absolute inset-y-5 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-accent-yellow shadow-[0_0_12px_rgba(255,182,39,0.7)]" />
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <svg
              viewBox="0 0 12 8"
              className="h-2.5 w-3 rotate-180 text-accent-yellow drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]"
              fill="currentColor"
            >
              <path d="M0 0h12L6 8z" />
            </svg>
          </span>
        </div>

        <div className="absolute inset-0 flex items-center">
          <motion.div
            className="flex items-center"
            style={{
              x,
              gap: TILE_GAP,
              willChange: 'transform',
              width: STRIP_WIDTH,
            }}
          >
            {Array.from({ length: STRIP_CYCLES }).map((_, cycle) =>
              TILE_SEQUENCE.map((num, idx) => (
                <DoubleTile
                  key={`${cycle}-${idx}`}
                  number={num}
                  size={TILE_SIZE}
                  highlight={
                    showResult &&
                    cycle === SPIN_CYCLES &&
                    num === lastResult!.rolledNumber
                  }
                />
              )),
            )}
          </motion.div>
        </div>
      </div>

      <div className="mt-4 flex min-h-[2.5rem] max-w-[520px] items-center justify-center px-3 text-center text-2xs font-medium tracking-[0.06em] text-white/55">
        {subtitle}
      </div>

      <AnimatePresence>
        {showResult && lastResult ? (
          <motion.div
            key={`${lastResult.kind}-${lastResult.rolledNumber}-${rollKey}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className={[
              'absolute right-4 top-4 z-10 rounded-2xl border px-4 py-3 backdrop-blur-md',
              isWin
                ? 'border-accent-green/40 bg-accent-green/10 text-accent-green shadow-glow'
                : 'border-accent-red/40 bg-accent-red/10 text-accent-red shadow-glow-red',
            ].join(' ')}
          >
            <div className="text-2xs font-semibold uppercase tracking-[0.2em] opacity-70">
              {isWin ? 'Landed' : 'Missed'}
            </div>
            <div className="flex items-baseline gap-2 font-mono text-xl font-bold tabular-nums">
              {isWin ? '+' : '−'}${formatMoney(lastResult.amount)}
              {isWin ? (
                <span className="text-sm opacity-80">
                  @ {formatMultiplier(lastResult.multiplier)}
                </span>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
