import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import {
  cn,
  formatMoney,
  StageResultToast,
  StageStatus,
  useCompactStage,
} from '../../core';
import { useSlideStore } from '../store/slideStore';
import { SlideCard } from './SlideCard';
import { useSlideAudio } from '../hooks/useSlideAudio';
import { formatMult } from '../utils/slide';

const CARD_WIDTH = 130;
const CARD_GAP = 12;
const CARD_WIDTH_COMPACT = 96;
const CARD_GAP_COMPACT = 8;

export function SlideStatus() {
  const status = useSlideStore((s) => s.status);
  const lastResult = useSlideStore((s) => s.lastResult);

  if (status === 'sliding') {
    return (
      <StageStatus tone="info" live>
        Sliding…
      </StageStatus>
    );
  }

  if (status === 'countdown') {
    return <StageStatus tone="info">Betting Open</StageStatus>;
  }

  if (!lastResult) {
    return <StageStatus>Ready</StageStatus>;
  }

  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Target Cleared</StageStatus>
  ) : (
    <StageStatus tone="loss">Bust</StageStatus>
  );
}

export function SlideStage() {
  const status = useSlideStore((s) => s.status);
  const rollKey = useSlideStore((s) => s.rollKey);
  const cards = useSlideStore((s) => s.cards);
  const targetCardIndex = useSlideStore((s) => s.targetCardIndex);
  const winningMultiplier = useSlideStore((s) => s.winningMultiplier);
  const target = useSlideStore((s) => s.target);
  const lastResult = useSlideStore((s) => s.lastResult);
  const resolveSlide = useSlideStore((s) => s.resolveSlide);
  const onlineCount = useSlideStore((s) => s.onlineCount);
  const countdownSeconds = useSlideStore((s) => s.countdownSeconds);

  const audio = useSlideAudio();
  const compact = useCompactStage();

  const cardWidth = compact ? CARD_WIDTH_COMPACT : CARD_WIDTH;
  const cardGap = compact ? CARD_GAP_COMPACT : CARD_GAP;
  const cardSlot = cardWidth + cardGap;

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(700);

  const x = useMotionValue(0);
  const lastSpunKeyRef = useRef<number>(-1);
  const prevCardIndexRef = useRef<number>(-1);

  // Resize observer to track carousel container width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.offsetWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Center initial winning card on load or resize
  useEffect(() => {
    if (status === 'sliding') return;
    const width = containerWidth || 700;
    const centerCard = targetCardIndex * cardSlot + cardWidth / 2;
    const initialX = width / 2 - centerCard;
    x.set(initialX);
  }, [containerWidth, cardSlot, cardWidth, targetCardIndex, status, x]);

  // Main Slide Animation
  useEffect(() => {
    if (status !== 'sliding' || winningMultiplier === null) return;
    if (lastSpunKeyRef.current === rollKey) return; // Already running for this roll

    lastSpunKeyRef.current = rollKey;

    const width = containerRef.current?.offsetWidth || containerWidth || 700;

    // Start tape from first few cards
    const startCardIdx = 3;
    const startX = width / 2 - (startCardIdx * cardSlot + cardWidth / 2);
    x.set(startX);

    const winningCardCenter = targetCardIndex * cardSlot + cardWidth / 2;
    // Slight random natural stop jitter inside the winning card boundary (±20% of card)
    const jitter = (Math.random() - 0.5) * (cardWidth * 0.35);
    const targetX = width / 2 - winningCardCenter + jitter;

    let animControl: { stop: () => void } | null = null;
    let lastTime = performance.now();
    let lastXPos = startX;

    // Monitor position each frame to play authentic ticking audio as cards pass the pointer
    const checkTick = () => {
      const curX = x.get();
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      const speed = dt > 0 ? Math.abs((curX - lastXPos) / dt) : 0;
      lastTime = now;
      lastXPos = curX;

      const pointerPos = width / 2 - curX;
      const cardUnderPointer = Math.floor(pointerPos / cardSlot);

      if (cardUnderPointer !== prevCardIndexRef.current) {
        prevCardIndexRef.current = cardUnderPointer;
        audio.playTick(Math.min(3, speed / 800));
      }

      if (status === 'sliding') {
        requestAnimationFrame(checkTick);
      }
    };

    requestAnimationFrame(checkTick);

    // Smooth deceleration curve with slower, suspenseful landing
    animControl = animate(x, targetX, {
      duration: 5.4,
      ease: [0.10, 0.82, 0.22, 1],
      onComplete: () => {
        // Precise spring snap directly to center
        const exactCenter = width / 2 - winningCardCenter;
        animate(x, exactCenter, {
          type: 'spring',
          stiffness: 260,
          damping: 24,
          onComplete: () => {
            const isWin = winningMultiplier >= target;
            audio.playLand(isWin);
            resolveSlide();
          },
        });
      },
    });

    return () => {
      if (animControl) animControl.stop();
    };
  }, [
    rollKey,
    status,
    winningMultiplier,
    target,
    containerWidth,
    cardSlot,
    cardWidth,
    targetCardIndex,
    x,
    audio,
    resolveSlide,
  ]);

  const isSliding = status === 'sliding';
  const isSettled = status !== 'sliding';
  const isResolved = status === 'resolved';

  const centerCardMultiplier = cards[targetCardIndex]?.multiplier ?? winningMultiplier ?? 2.0;
  const isWin = lastResult ? lastResult.kind === 'win' : centerCardMultiplier >= target;
  const isLoss = lastResult ? lastResult.kind === 'loss' : centerCardMultiplier < target;

  return (
    <div className="flex w-full flex-col gap-2 sm:gap-3">
      {/* Main Slide Carousel Track Viewport */}
      <div
        ref={containerRef}
        className="relative flex h-[210px] sm:h-[240px] w-full items-end pb-8 overflow-hidden select-none"
      >
        {/* Soft edge fade masks on left and right for graceful card ingress/egress */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-[var(--g-stage,#0b1a12)] to-transparent z-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 bg-gradient-to-l from-[var(--g-stage,#0b1a12)] to-transparent z-20" />

        {/* Center Pointer Marker (Stake Stem with Ring at the base of the center card) */}
        <div className="pointer-events-none absolute bottom-1 sm:bottom-1.5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center">
          {/* Vertical indicator stem line */}
          <div
            className={cn(
              'h-4 sm:h-5 w-[2px] transition-colors duration-300',
              isSettled && isWin
                ? 'bg-(--g-success) drop-shadow-[0_0_3px_color-mix(in_oklab,var(--g-success)_70%,transparent)]'
                : isSettled && isLoss
                ? 'bg-[#ef4444] drop-shadow-[0_0_3px_rgba(239,68,68,0.6)]'
                : 'bg-white drop-shadow-[0_0_3px_rgba(255,255,255,0.6)]',
            )}
          />
          {/* Ring circle at bottom */}
          <div
            className={cn(
              'size-2.5 sm:size-3 rounded-full border-2 bg-[#0f1923] -mt-0.5 transition-colors duration-300',
              isSettled && isWin
                ? 'border-(--g-success) shadow-[0_0_4px_color-mix(in_oklab,var(--g-success)_70%,transparent)]'
                : isSettled && isLoss
                ? 'border-[#ef4444] shadow-[0_0_4px_rgba(239,68,68,0.6)]'
                : 'border-white shadow-[0_0_4px_rgba(255,255,255,0.5)]',
            )}
          />
        </div>

        {/* Moving Strip of Multiplier Cards: aligned at the bottom so tops curve dynamically */}
        <motion.div
          style={{ x }}
          className="flex shrink-0 items-end gap-2 sm:gap-3 py-1 pl-2"
        >
          {cards.map((card, idx) => {
            const isCenterCard = idx === targetCardIndex;

            return (
              <SlideCard
                key={card.id}
                card={card}
                idx={idx}
                x={x}
                cardSlot={cardSlot}
                cardWidth={cardWidth}
                containerWidth={containerWidth}
                isCenter={isCenterCard}
                isSettled={isSettled}
                isResolved={isResolved}
                isWin={isWin}
                isLoss={isLoss}
                isSliding={isSliding}
                target={target}
              />
            );
          })}
        </motion.div>
      </div>

      {/* Stage Bottom Subtitle readout */}
      <div className="flex w-full items-center justify-between px-1 text-xs text-[#8a9ba8]">
        <div>
          Target:{' '}
          <span className="font-bold tabular-nums text-white">
            {formatMult(target)}
          </span>
        </div>
        <div>
          {isSliding ? (
            <span className="font-semibold text-(--g-success) animate-pulse">
              Decelerating…
            </span>
          ) : isResolved && lastResult ? (
            isWin ? (
              <span className="font-bold text-(--g-success)">
                Won ${formatMoney(lastResult.payout)} ({formatMult(lastResult.rolled)})
              </span>
            ) : (
              <span className="text-slate-400">
                Landed {formatMult(lastResult.rolled)}
              </span>
            )
          ) : (
            <span>Hit or exceed target to win</span>
          )}
        </div>
      </div>

      {/* Stake-style Multiplayer Room Status Footer Bar */}
      <div className="g-plate flex w-full items-center justify-between rounded-(--g-radius-lg) bg-(--g-surface) px-3 py-2 text-[11px] sm:text-xs text-(--g-muted)">
        {/* Active Online Players Count */}
        <div className="flex items-center gap-1.5 font-bold text-(--g-muted)">
          <svg className="w-4 h-4 text-(--g-muted)" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
          </svg>
          <span className="tabular-nums text-(--g-fg) font-extrabold">{onlineCount}</span>
        </div>

        {/* Center Progress / Next Round */}
        <div className="flex flex-col items-center gap-1 min-w-[140px] sm:min-w-[200px]">
          <span className="text-[11px] font-semibold text-(--g-muted) tabular-nums">
            {status === 'countdown' ? (
              <span>Next round in: {countdownSeconds.toFixed(1)}s</span>
            ) : isSliding ? (
              <span className="text-(--g-success) animate-pulse">Tape spinning…</span>
            ) : isResolved ? (
              <span className="text-(--g-fg)">Landed {formatMult(winningMultiplier ?? 2.0)}</span>
            ) : (
              <span>Next round ready</span>
            )}
          </span>
          <div className="h-1.5 w-full rounded-full bg-(--g-surface-2) overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-150',
                status === 'countdown'
                  ? 'bg-[#3b82f6]'
                  : isSliding
                  ? 'w-full bg-(--g-success) animate-pulse'
                  : 'w-full bg-(--g-muted)',
              )}
              style={
                status === 'countdown'
                  ? { width: `${Math.max(4, Math.min(100, (countdownSeconds / 4.5) * 100))}%` }
                  : undefined
              }
            />
          </div>
        </div>

        {/* Network Status indicator */}
        <div className="flex items-center gap-1.5 font-semibold text-[11px] text-(--g-muted)">
          <span className="hidden sm:inline">Network Status</span>
          <span className="h-2 w-2 rounded-full bg-(--g-success) shadow-[0_0_6px_var(--g-success)]" />
        </div>
      </div>

      <StageResultToast
        show={isResolved && !!lastResult}
        resultKey={`${lastResult?.kind}-${lastResult?.rolled}-${rollKey}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Target Hit' : 'Bust'}
        value={`${isWin ? '+' : '−'}$${formatMoney(
          isWin ? lastResult?.payout ?? 0 : Math.abs(lastResult?.profit ?? 0),
        )}`}
        detail={isWin ? `@ ${formatMult(lastResult?.target ?? 0)}` : undefined}
      />
    </div>
  );
}
