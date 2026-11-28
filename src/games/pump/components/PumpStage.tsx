import { memo, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePumpStore } from '../store/pumpStore';
import { formatMoney, formatMultiplier, StageResultToast } from '../../core';
import { StageStatus } from '../../core/frame/StageStatus';
import {
  DIFFICULTY_CONFIGS,
  getMaxPumps,
} from '../utils/pump';
import type { PumpDifficulty } from '../types';

const SUBMARINE_DOTS: Array<{ id: PumpDifficulty; cx: number }> = [
  { id: 'easy', cx: 107.25 },
  { id: 'medium', cx: 132.09 },
  { id: 'hard', cx: 156.94 },
  { id: 'expert', cx: 181.79 },
];

export function PumpStatus() {
  const status = usePumpStore((s) => s.status);
  const currentStep = usePumpStore((s) => s.currentStep);
  const difficulty = usePumpStore((s) => s.difficulty);
  const lastResult = usePumpStore((s) => s.lastResult);
  const maxPumps = getMaxPumps(difficulty);

  if (status === 'pumping') {
    return (
      <StageStatus tone="info" live>
        Pumping...
      </StageStatus>
    );
  }
  if (status === 'active') {
    return (
      <StageStatus tone="info">
        Pump {currentStep}/{maxPumps} Active
      </StageStatus>
    );
  }
  if ((status === 'cashed_out' || status === 'idle') && lastResult?.outcome === 'win') {
    return (
      <StageStatus tone="win">
        Win ${formatMoney(lastResult.payout)} ({formatMultiplier(lastResult.multiplier)})
      </StageStatus>
    );
  }
  if ((status === 'burst' || status === 'idle') && lastResult?.outcome === 'loss') {
    return <StageStatus tone="loss">Balloon Popped</StageStatus>;
  }
  return <StageStatus>Ready to Pump</StageStatus>;
}

export const PumpStage = memo(function PumpStage() {
  const status = usePumpStore((s) => s.status);
  const currentStep = usePumpStore((s) => s.currentStep);
  const currentMultiplier = usePumpStore((s) => s.currentMultiplier);
  const difficulty = usePumpStore((s) => s.difficulty);
  const isPumpAnimating = usePumpStore((s) => s.isPumpAnimating);
  const roundResetKey = usePumpStore((s) => s.roundResetKey);
  const lastResult = usePumpStore((s) => s.lastResult);
  const pump = usePumpStore((s) => s.pump);

  const config = DIFFICULTY_CONFIGS[difficulty];
  const themeColor = config?.color ?? '#e9113c';
  const maxPumps = config.maxPumps;
  const ladder = config.ladder;

  const isPopped = status === 'burst';
  const isCashedOut = status === 'cashed_out';
  const isActive = status === 'active' || status === 'pumping';
  const isSettled = (status === 'burst' || status === 'cashed_out' || status === 'idle') && lastResult !== null;
  const isDeflated = currentStep === 0 && !isCashedOut && !isPopped;

  // Exact nozzle collar attachment point from Stake SVG:
  // Submarine viewBox: 0 0 843.99 149.86.
  // Nozzle top center is at (428.09, 0).
  const NOZZLE_X = 428.09;
  const NOZZLE_Y = 0;

  // Rectangular Neck dimensions (from User SVG: width="59.6" height="54.6", scaled to viewBox)
  const NECK_WIDTH = 24;
  const NECK_HEIGHT = 22;

  // Balloon radius based on pump step:
  // Step 1: ~48px, Step 2: ~62px, Step 3: ~78px (Screenshot 2), climbing to 142px
  const balloonRadius = useMemo(() => {
    if (currentStep <= 0) return 36;
    const progress = Math.min(1, currentStep / Math.max(1, maxPumps));
    return 46 + Math.pow(progress, 0.72) * 96;
  }, [currentStep, maxPumps]);

  // Center Y of balloon sphere (sits cleanly on top of the red rectangular neck)
  const balloonCenterY = useMemo(() => {
    return NOZZLE_Y - NECK_HEIGHT - balloonRadius + 2;
  }, [balloonRadius]);

  // Track the last active balloon radius and center for in-place burst
  const lastRadiusRef = useRef(balloonRadius);
  const lastCenterYRef = useRef(balloonCenterY);

  useEffect(() => {
    if (currentStep > 0 && !isPopped) {
      lastRadiusRef.current = balloonRadius;
      lastCenterYRef.current = balloonCenterY;
    }
  }, [balloonRadius, balloonCenterY, currentStep, isPopped]);

  const burstRadius = lastRadiusRef.current;
  const burstCenterY = lastCenterYRef.current;

  // Shards of the balloon exploding outward from its circumference
  const burstShards = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2 + (Math.sin(i * 3.7) * 0.15);
      const distance = burstRadius * 1.3 + (i % 3) * 28;
      const startX = Math.cos(angle) * (burstRadius * 0.9);
      const startY = Math.sin(angle) * (burstRadius * 0.9);
      const targetX = Math.cos(angle) * (burstRadius + distance);
      const targetY = Math.sin(angle) * (burstRadius + distance) + 24;
      const size = 8 + (i % 4) * 4;
      const rotation = ((i * 73) % 720) - 360;
      return { id: i, startX, startY, targetX, targetY, size, rotation, color: themeColor };
    });
  }, [burstRadius, themeColor]);

  // Submarine shrinks as multiplier rises so the large balloon always fits in screen!
  // Anchored at bottom (428px 150px), scales down from 1.0 to ~0.55
  const submarineScale = useMemo(() => {
    if (currentStep <= 0) return 1.0;
    const stepRatio = Math.min(1, currentStep / Math.max(1, maxPumps));
    return Math.max(0.55, 1.0 - Math.pow(stepRatio, 0.72) * 0.45);
  }, [currentStep, maxPumps]);

  // Full multiplier ladder with 1.00x prepended for step 0
  const fullLadder = useMemo(() => [1.0, ...ladder], [ladder]);

  // Bottom multiplier track slide offset:
  // Card width 76px + gap 6px = 82px.
  // Step 0: slideX = 0 (1.00x active at slot 0)
  // Step 1: slideX = 0 (1.23x active at slot 1)
  // Step 2: slideX = -82 (1.55x active at slot 1, 1.23x on left)
  // Step 3: slideX = -164 (1.98x active at slot 1, 1.55x on left - Screenshot 2)
  const slideX = useMemo(() => {
    const cardStepWidth = 82;
    if (currentStep <= 1) return 0;
    return -(currentStep - 1) * cardStepWidth;
  }, [currentStep]);

  return (
    <div className="relative flex h-full min-h-[335px] w-full flex-col justify-between overflow-hidden select-none frame-sm:min-h-[540px]">
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.outcome}-${lastResult?.multiplier}-${lastResult?.payout}-${roundResetKey}`}
        tone={lastResult?.outcome === 'win' ? 'win' : 'loss'}
        label={
          lastResult?.outcome === 'win'
            ? 'Cashed Out'
            : 'Balloon Popped'
        }
        value={
          lastResult?.outcome === 'win'
            ? `+$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={
          lastResult?.outcome === 'win'
            ? formatMultiplier(lastResult.multiplier)
            : '0.00x'
        }
      />

      {/* 1. Main Stage Scene: Submarine & Balloon Canvas */}
      <div className="relative flex flex-1 w-full items-end justify-center overflow-hidden">
        {/* Scalable Submarine & Balloon: Pinned firmly to bottom (originY: 1 / center bottom) so it stays grounded */}
        <motion.div
          className="relative flex w-full max-w-[844px] items-end justify-center select-none"
          style={{
            originX: 0.5,
            originY: 1,
            transformOrigin: 'center bottom',
          }}
          animate={{
            scale: submarineScale,
          }}
          transition={{
            type: 'spring',
            stiffness: 240,
            damping: 24,
          }}
        >
          <svg
            viewBox="0 -220 844 370"
            className="w-full h-auto overflow-visible select-none pointer-events-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Glowing Hull Porthole LED Light (Glows in active difficulty color) */}
              <filter id="portholeLedGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="redLedGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* BALLOON LAYER (Attaches to periscope nozzle tip at NOZZLE_X=428.09, NOZZLE_Y=0) */}
            
            {/* 1. Deflated Floppy Balloon (Exact pixel contour match to Image 1 / Stake deflated balloon) */}
            {isDeflated && (
              <motion.g
                key={`deflated-${roundResetKey}-${difficulty}`}
                style={{
                  transformOrigin: `${NOZZLE_X}px ${NOZZLE_Y}px`,
                }}
                initial={{
                  scaleY: 0,
                  scaleX: 0.25,
                  y: 18,
                  opacity: 0,
                }}
                animate={{
                  scaleY: [0, 1.3, 0.9, 1.04, 1],
                  scaleX: [0.25, 1.15, 0.95, 1.02, 1],
                  y: [18, -5, 2, -1, 0],
                  rotate: [-14, 7, -3, 0],
                  opacity: [0, 1, 1, 1, 1],
                }}
                transition={{
                  duration: 0.65,
                  ease: [0.34, 1.5, 0.64, 1],
                }}
              >
                {/* Wide soft rubber balloon cap draped over collar with right drooping lobe and crease slit (Image 1) */}
                <path
                  d="M 412.5 0
                     C 411 -10, 411 -20, 412 -26
                     C 413 -32, 415 -38, 419 -43
                     C 424 -48, 431 -53, 440 -56
                     C 445 -57.5, 452 -57.5, 458 -55.5
                     C 467 -52, 476 -46, 481 -38
                     C 485 -30, 487 -18, 487 0
                     C 487 11, 486 20, 483 26
                     C 480 31, 474 35.5, 467 36
                     C 460 36.5, 453 34, 449 27
                     C 446 21, 446 11, 446.5 0
                     L 446.5 -18
                     C 446.5 -21, 443.8 -21, 443.8 -18
                     L 443.8 0
                     Z"
                  fill={themeColor}
                />
              </motion.g>
            )}

            {/* 2. Inflated Round Balloon with Center Multiplier & User's Rectangular Neck (Emerging from pipe) */}
            <AnimatePresence>
              {!isPopped && !isDeflated && (
                <motion.g
                  key="inflated-balloon"
                  className={
                    isActive && !isPumpAnimating
                      ? 'cursor-pointer pointer-events-auto outline-none select-none focus:outline-none focus:ring-0'
                      : 'pointer-events-none outline-none select-none'
                  }
                  style={{
                    transformOrigin: `${NOZZLE_X}px ${NOZZLE_Y}px`,
                    outline: 'none',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isActive && !isPumpAnimating) {
                      void pump();
                    }
                  }}
                  whileHover={isActive && !isPumpAnimating ? { scale: 1.025 } : undefined}
                  whileTap={isActive && !isPumpAnimating ? { scale: 0.97 } : undefined}
                  initial={{
                    scaleY: 0.1,
                    scaleX: 0.25,
                    y: 20,
                    opacity: 0,
                  }}
                  animate={
                    isCashedOut
                      ? {
                          y: -800,
                          x: [0, -25, 25, -15, 0],
                          opacity: [1, 1, 0.7, 0],
                          transition: {
                            duration: 1.8,
                            ease: [0.25, 0.1, 0.25, 1],
                          },
                        }
                      : isPumpAnimating
                        ? {
                            scale: [1, 1.14, 0.94, 1.03, 1],
                            scaleY: [1, 1.18, 0.92, 1.04, 1],
                            scaleX: [1, 0.92, 1.06, 0.98, 1],
                            opacity: 1,
                            y: 0,
                            x: 0,
                            transition: { duration: 0.32, ease: 'easeOut' },
                          }
                        : {
                            scale: 1,
                            scaleY: [0.1, 1.35, 0.92, 1.04, 1],
                            scaleX: [0.25, 0.85, 1.08, 0.98, 1],
                            opacity: [0, 1, 1, 1, 1],
                            y: [20, -10, 3, -1, 0],
                            x: 0,
                            transition: {
                              duration: 0.58,
                              ease: [0.34, 1.5, 0.64, 1],
                            },
                          }
                  }
                >
                  {/* RED RECTANGULAR NECK CONNECTING NOZZLE TO BALLOON (Rectangle_1 from User's SVG) */}
                  <rect
                    id="Rectangle_1"
                    x={NOZZLE_X - NECK_WIDTH / 2}
                    y={NOZZLE_Y - NECK_HEIGHT}
                    width={NECK_WIDTH}
                    height={NECK_HEIGHT}
                    fill={themeColor}
                  />

                  {/* Main Balloon Sphere (seamlessly resting on top of the neck) */}
                  <circle
                    cx={NOZZLE_X}
                    cy={balloonCenterY}
                    r={balloonRadius}
                    fill={themeColor}
                  />

                  {/* White Glossy Specular Highlight (Upper-Right Shoulder, matching Screenshot) */}
                  <ellipse
                    cx={NOZZLE_X + balloonRadius * 0.44}
                    cy={balloonCenterY - balloonRadius * 0.44}
                    rx={Math.max(6, balloonRadius * 0.22)}
                    ry={Math.max(3.5, balloonRadius * 0.12)}
                    transform={`rotate(38 ${NOZZLE_X + balloonRadius * 0.44} ${balloonCenterY - balloonRadius * 0.44})`}
                    fill="#ffffff"
                    fillOpacity="0.88"
                  />

                  {/* Bold White Multiplier Text in Dead Center of Balloon */}
                  <motion.text
                    x={NOZZLE_X}
                    y={balloonCenterY}
                    fill="#ffffff"
                    fontSize={Math.max(20, balloonRadius * 0.44)}
                    fontWeight="900"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    textAnchor="middle"
                    dominantBaseline="central"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.32, ease: 'easeOut' }}
                  >
                    {formatMultiplier(currentMultiplier)}
                  </motion.text>
                </motion.g>
              )}
            </AnimatePresence>

            {/* 3. BALLOON POP BURST ANIMATION (Happens EXACTLY at the balloon center!) */}
            <AnimatePresence>
              {isPopped && (
                <g key="balloon-pop-explosion">
                  {/* Shockwave expanding ring from exact balloon center */}
                  <motion.circle
                    cx={NOZZLE_X}
                    cy={burstCenterY}
                    initial={{ r: burstRadius * 0.5, strokeWidth: 8, opacity: 1 }}
                    animate={{ r: burstRadius * 2.2, strokeWidth: 1, opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    stroke={themeColor}
                    fill="none"
                  />

                  {/* Secondary bright flash ring */}
                  <motion.circle
                    cx={NOZZLE_X}
                    cy={burstCenterY}
                    initial={{ r: burstRadius * 0.2, strokeWidth: 5, opacity: 0.9 }}
                    animate={{ r: burstRadius * 1.5, strokeWidth: 0.5, opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    stroke="#ffffff"
                    fill={themeColor}
                    fillOpacity={0.25}
                  />

                  {/* Red rubber shards exploding outward from the exact balloon surface */}
                  {burstShards.map((s) => (
                    <motion.rect
                      key={s.id}
                      x={NOZZLE_X + s.startX}
                      y={burstCenterY + s.startY}
                      width={s.size}
                      height={s.size * 0.55}
                      rx={2.5}
                      fill={s.color}
                      initial={{
                        x: 0,
                        y: 0,
                        scale: 1,
                        opacity: 1,
                        rotate: 0,
                      }}
                      animate={{
                        x: s.targetX - s.startX,
                        y: s.targetY - s.startY,
                        scale: 0.15,
                        opacity: 0,
                        rotate: s.rotation,
                      }}
                      transition={{
                        duration: 0.52,
                        ease: 'easeOut',
                      }}
                    />
                  ))}

                  {/* Popped multiplier text dissolving at the burst location */}
                  <motion.text
                    x={NOZZLE_X}
                    y={burstCenterY}
                    fill="#ffffff"
                    fontSize={Math.max(22, burstRadius * 0.44)}
                    fontWeight="900"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    textAnchor="middle"
                    dominantBaseline="central"
                    initial={{ scale: 1, opacity: 1 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  >
                    POPPED
                  </motion.text>
                </g>
              )}
            </AnimatePresence>

            {/* EXACT SUBMARINE STRUCTURE PROVIDED BY USER (Stake Original Pipes & Hull) */}
            <g id="Pipes">
              {/* 1. Submarine Front Bow Hull */}
              <path
                fill="#42494a"
                d="M79.68,66.55h147.67c32.06,0,58.1,26.03,58.1,58.1v25.21H0v-3.63C0,102.25,35.7,66.55,79.68,66.55Z"
              />

              {/* 2. Submarine Mid Hull */}
              <path
                fill="#42494a"
                d="M129.41,108.2h270.4c22.99,0,41.65,18.66,41.65,41.65H129.41v-41.65h0Z"
              />

              {/* 3. Submarine Conning Tower */}
              <path
                fill="#42494a"
                d="M390.18,61.76h75.82c13.05,0,23.64,10.59,23.64,23.64v64.45h-123.11v-64.45c0-13.05,10.59-23.64,23.64-23.64Z"
              />

              {/* 4. Submarine Aft Low Deck */}
              <path
                fill="#42494a"
                d="M489.64,129.03h333.52c11.49,0,20.83,9.33,20.83,20.83h-354.34v-20.83h0Z"
              />

              {/* 5. Periscope Tower Mounting Pad / Neck Base */}
              <path
                fill="#42494a"
                d="M428.09,45.09h0c6.23,0,11.29,5.06,11.29,11.29v18.25h-22.59v-18.25c0-6.23,5.06-11.29,11.29-11.29Z"
              />

              {/* 6. Periscope Stem Rod */}
              <rect
                fill="#42494a"
                x="421.4"
                y="8.11"
                width="13.38"
                height="40.54"
              />

              {/* 7. Periscope Nozzle Tip Collar (attachment at NOZZLE_X=428.09, NOZZLE_Y=0) */}
              <path
                fill="#42494a"
                d="M413.5,0h29.18v19.04c0,7.33-5.95,13.29-13.29,13.29h-2.61c-7.33,0-13.29-5.95-13.29-13.29V0h0Z"
              />

              {/* 8. Four Portholes: Dot lights up according to difficulty level! */}
              {SUBMARINE_DOTS.map((dot) => {
                const isSelected = difficulty === dot.id;
                return (
                  <circle
                    key={dot.id}
                    fill={isSelected ? themeColor : '#202323'}
                    cx={dot.cx}
                    cy={110.64}
                    r={4.96}
                    filter={isSelected ? 'url(#portholeLedGlow)' : undefined}
                  />
                );
              })}
            </g>
          </svg>
        </motion.div>
      </div>

      {/* 2. Bottom Multiplier Track / Slider (Exact match to Screenshot 1 & 2) */}
      <div className="z-20 w-full overflow-hidden py-2 border-t border-white/5 shadow-2xl">
        <div className="relative w-full overflow-hidden">
          <motion.div
            className="flex items-center gap-1.5 whitespace-nowrap will-change-transform"
            animate={{ x: slideX }}
            transition={{
              type: 'spring',
              stiffness: 280,
              damping: 28,
            }}
          >
            {fullLadder.map((mult, idx) => {
              const isCurrent = idx === currentStep;

              return (
                <div
                  key={idx}
                  className={`flex min-w-[76px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap tabular-nums rounded-[6px] px-1.5 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold frame-sm:px-2 frame-sm:py-1.5 frame-sm:text-(length:--g-text-xs) ${
                    isCurrent
                      ? 'bg-[#18f396] bg-(--g-success) text-(--g-success-fg)'
                      : 'bg-[#333d49] bg-(--g-surface-3) text-(--g-fg)/80'
                  }`}
                >
                  {formatMultiplier(mult)}
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
});
