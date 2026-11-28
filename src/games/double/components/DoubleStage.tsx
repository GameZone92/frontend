import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import {
  GameAsset,
  GameParagraph,
  cn,
  StageResultToast,
  StageStatus,
  formatMoney,
  formatMultiplier,
  useCompactStage,
} from '../../core';
import { useDoubleStore } from '../store/doubleStore';
import { colorLabel, TILE_SEQUENCE } from '../utils/double';
import { DoubleTile } from './DoubleTile';
import { DoubleRecentRolls } from './DoubleRecentRolls';

const TILE_SIZE = 80;
const TILE_GAP = 8;
/** Phones: smaller tiles so more of the strip is visible. */
const TILE_SIZE_COMPACT = 52;
const TILE_GAP_COMPACT = 6;
const STRIP_CYCLES = 12;


/** READY / ROLLING / WIN / MISS pill for the stage header. */
export function DoubleStatus() {
  const status = useDoubleStore((s) => s.status);
  const timeLeft = useDoubleStore((s) => s.timeLeft);
  const lastResult = useDoubleStore((s) => s.lastResult);
  if (status === 'rolling') {
    return (
      <StageStatus tone="info" live>
        Rolling
      </StageStatus>
    );
  }
  if (status === 'betting') {
    return (
      <StageStatus tone="win" live>
        {timeLeft}s
      </StageStatus>
    );
  }
  if (status !== 'resolved') return <StageStatus>Ready</StageStatus>;
  return lastResult?.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Miss</StageStatus>
  );
}

function Pointer({ flip = false }: { flip?: boolean }) {
  const cls = flip ? 'h-2.5 w-3 rotate-180 text-(--g-gold)' : 'h-2.5 w-3 text-(--g-gold)';
  return (
    <GameAsset
      slot="double-pointer"
      data={{ flip }}
      className={cls}
      fallback={
        <svg viewBox="0 0 12 8" className={cls} fill="currentColor">
          <path d="M0 0h12L6 8z" />
        </svg>
      }
    />
  );
}

export function DoubleStage() {
  const status = useDoubleStore((s) => s.status);
  const rolledNumber = useDoubleStore((s) => s.rolledNumber);
  const rollKey = useDoubleStore((s) => s.rollKey);
  const lockedColor = useDoubleStore((s) => s.lockedColor);
  const lastResult = useDoubleStore((s) => s.lastResult);

  const compact = useCompactStage();
  const tileSize = compact ? TILE_SIZE_COMPACT : TILE_SIZE;
  const tileGap = compact ? TILE_GAP_COMPACT : TILE_GAP;
  const tileSlot = tileSize + tileGap;
  const cycleWidth = TILE_SEQUENCE.length * tileSlot;
  const stripWidth = STRIP_CYCLES * cycleWidth;

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(700);
  const x = useMotionValue(0);

  const lastSpunKeyRef = useRef<number>(-1);
  const targetTileIdxRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.offsetWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Tile size changes at the phone breakpoint: keep the same tile under the pointer.
  const prevSlotRef = useRef(tileSlot);
  useEffect(() => {
    const prev = prevSlotRef.current;
    prevSlotRef.current = tileSlot;
    if (prev === tileSlot) return;
    const mid = containerWidth / 2;
    x.set(mid - ((mid - x.get()) / prev) * tileSlot);
  }, [tileSlot, containerWidth, x]);

  // Main Wheel Roll Animation: triggers once per round when rolling begins
  useEffect(() => {
    if (status !== 'rolling' || rolledNumber === null) return;
    if (lastSpunKeyRef.current === rollKey) return; // already spinning this round

    lastSpunKeyRef.current = rollKey;

    const width = containerRef.current?.offsetWidth || containerWidth || 700;
    const seqIdx = TILE_SEQUENCE.indexOf(rolledNumber);
    if (seqIdx === -1) return;

    // Normalize starting position seamlessly into the first cycle
    const current = x.get();
    const normalized = -(((Math.abs(current) % cycleWidth) + cycleWidth) % cycleWidth);
    x.set(normalized);

    // Land on cycle 7 for a dramatic 5-6 full loop spin
    const targetCycle = 7;
    const absoluteIdx = targetCycle * TILE_SEQUENCE.length + seqIdx;
    targetTileIdxRef.current = absoluteIdx;

    const tileCenter = absoluteIdx * tileSlot + tileSize / 2;
    // Jitter stays comfortably inside the tile boundary (±30% of tile size)
    const jitter = (Math.random() - 0.5) * (tileSize * 0.4);
    const targetX = width / 2 - tileCenter + jitter;

    // Authentic CSGO/Stake friction deceleration easing curve
    void animate(x, targetX, {
      duration: 3.6,
      ease: [0.12, 0.8, 0.2, 1],
    });

    return () => {
      // do not cancel if still rolling the same key
    };
  }, [rollKey, status, rolledNumber, x, cycleWidth, tileSlot, tileSize, containerWidth]);

  // When round resolves, gently spring-align the winning tile to dead center under the pointer
  useEffect(() => {
    if (status !== 'resolved' || rolledNumber === null) return;

    const width = containerRef.current?.offsetWidth || containerWidth || 700;
    const seqIdx = TILE_SEQUENCE.indexOf(rolledNumber);
    if (seqIdx === -1) return;

    const targetIdx = targetTileIdxRef.current ?? (7 * TILE_SEQUENCE.length + seqIdx);
    targetTileIdxRef.current = targetIdx;

    const centered = width / 2 - (targetIdx * tileSlot + tileSize / 2);

    // If loaded fresh in resolved state, snap immediately without large spring
    if (Math.abs(x.get()) < 5) {
      x.set(centered);
      return;
    }

    if (Math.abs(x.get() - centered) < 1) {
      x.set(centered);
      return;
    }

    const controls = animate(x, centered, {
      type: 'spring',
      stiffness: 260,
      damping: 28,
    });
    return () => controls.stop();
  }, [status, rolledNumber, containerWidth, tileSlot, tileSize, x]);

  const isRolling = status === 'rolling';
  const isResolved = status === 'resolved';
  const showResult = isResolved && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const timeLeft = useDoubleStore((s) => s.timeLeft);
  const totalDuration = useDoubleStore((s) => s.totalDuration);

  const subtitle = isRolling
    ? `Carousel locked on ${colorLabel(lockedColor ?? 'red')} — watch the strip…`
    : showResult && lastResult
      ? isWin
        ? `${colorLabel(lastResult.rolledColor)} ${lastResult.rolledNumber} hit — won $${formatMoney(lastResult.amount)} at ${formatMultiplier(lastResult.multiplier)}`
        : `Landed on ${colorLabel(lastResult.rolledColor)} ${lastResult.rolledNumber} — you picked ${colorLabel(lastResult.pickColor)}`
      : 'Pick a colour and place a bet — the strip will spin and land on one tile';

  return (
    <>
      {/* CSGO-Style Previous Rolls Chips & 100-Round Stats Bar */}
      <DoubleRecentRolls />

      {/* CSGO-Style Countdown Progress Bar */}
      <div className="relative mb-3 flex w-full max-w-[760px] flex-col px-1">
        <div className="flex w-full items-center justify-between pb-1.5 text-xs font-semibold">
          <div className="flex items-center gap-2">
            {status === 'rolling' ? (
              <span className="flex items-center gap-1.5 text-(--g-gold) font-bold uppercase tracking-wider animate-pulse">
                <span className="size-2 rounded-full bg-(--g-gold) animate-ping" />
                Rolling...
              </span>
            ) : status === 'resolved' ? (
              <span className="flex items-center gap-1.5 text-(--g-muted) font-medium">
                Round Completed
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-(--g-success) font-bold uppercase tracking-wider">
                <span className="size-2 rounded-full bg-(--g-success)" />
                Rolling in {timeLeft}s
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-(--g-muted)">
            {status === 'betting' ? `${timeLeft}s left` : status === 'rolling' ? 'No more bets' : 'Next round soon'}
          </span>
        </div>

        <div className="relative h-1.5 w-full overflow-hidden rounded-full border border-(--g-border)/40 bg-(--g-input)">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-1000 ease-linear',
              status === 'rolling'
                ? 'w-full bg-gradient-to-r from-(--g-gold) to-amber-400 animate-pulse'
                : timeLeft <= 3
                ? 'bg-gradient-to-r from-(--g-danger) to-amber-500'
                : 'bg-(--g-success)',
            )}
            style={{
              width:
                status === 'rolling'
                  ? '100%'
                  : `${Math.min(100, Math.max(0, (timeLeft / (totalDuration || 15)) * 100))}%`,
            }}
          />
        </div>
      </div>

      <div className="relative w-full max-w-[760px] px-1">
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-(--g-radius-lg) bg-(--g-input)"
          style={{
            height: tileSize + (compact ? 52 : 76),
            boxShadow: [
              'inset 0 8px 24px oklch(0 0 0 / calc(0.7 * var(--g-shadow)))',
              'inset 0 -1px 0 oklch(1 1 1 / calc(0.06 * var(--g-light)))',
              '0 0 0 1px oklch(0 0 0 / calc(0.5 * var(--g-shadow)))',
              '0 0 0 calc(5px * var(--g-edge-scale)) var(--g-surface-2)',
              '0 0 0 calc(6px * var(--g-edge-scale)) oklch(1 1 1 / calc(0.1 * var(--g-light)))',
              '0 0 0 calc(5px * var(--g-edge-scale) + var(--g-outline-w)) var(--g-outline-c)',
              '0 18px 32px oklch(0 0 0 / calc(0.5 * var(--g-shadow)))',
            ].join(', '),
          }}
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-(--g-input) via-(--g-input)/70 to-transparent frame-sm:w-40" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-(--g-input) via-(--g-input)/70 to-transparent frame-sm:w-40" />
          {/* glass sheen */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1/3"
            style={{
              backgroundImage:
                'linear-gradient(to bottom, oklch(1 0 0 / calc(0.07 * var(--g-gloss))), transparent)',
            }}
          />

          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 -translate-x-1/2">
            <span className="absolute left-1/2 top-1.5 -translate-x-1/2">
              <Pointer />
            </span>
            <span
              className="absolute inset-y-5 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-(--g-gold) opacity-80"
              style={{
                boxShadow:
                  '0 0 10px color-mix(in oklab, var(--g-gold) calc(100% * var(--g-glow)), transparent)',
              }}
            />
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2">
              <Pointer flip />
            </span>
          </div>

          <div
            className="absolute inset-0 flex items-center"
            style={{
              transform:
                'perspective(var(--g-perspective, 800px)) rotateX(calc(14deg * var(--g-tilt, 1)))',
              transformOrigin: '50% 60%',
            }}
          >
            <motion.div
              className="flex items-center"
              style={{
                x,
                gap: tileGap,
                willChange: 'transform',
                width: stripWidth,
              }}
            >
              {Array.from({ length: STRIP_CYCLES }).map((_, cycle) =>
                TILE_SEQUENCE.map((num, idx) => {
                  const absoluteIdx = cycle * TILE_SEQUENCE.length + idx;
                  const isWinningTile =
                    isResolved &&
                    rolledNumber !== null &&
                    (targetTileIdxRef.current !== null
                      ? absoluteIdx === targetTileIdxRef.current
                      : cycle === 7 && num === rolledNumber);

                  return (
                    <DoubleTile
                      key={`${cycle}-${idx}`}
                      number={num}
                      size={tileSize}
                      highlight={isWinningTile}
                    />
                  );
                }),
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <GameParagraph
        variant="hint"
        className="mt-3 flex min-h-8 max-w-[560px] items-center justify-center px-3 text-center text-xs text-white/50"
      >
        {subtitle}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.rolledNumber}-${rollKey}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Landed' : 'Missed'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `@ ${formatMultiplier(lastResult?.multiplier ?? 0)}` : undefined}
      />
    </>
  );
}
