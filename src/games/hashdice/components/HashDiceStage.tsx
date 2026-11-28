import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { StageStatus, StageResultToast, formatMoney, cn } from '../../core';
import {
  useHashDiceStore,
} from '../store/hashDiceStore';

import hashDiceMachineImg from '../../../assets/games/hash-dice/hash-dice.png';
import leverBallImg from '../../../assets/games/hash-dice/lever-ball.png';
import leverStickImg from '../../../assets/games/hash-dice/lever-stick.png';
import numbersShadowImg from '../../../assets/games/hash-dice/numbers-shadow.png';

export function HashDiceStatus() {
  const status = useHashDiceStore((s) => s.status);
  const lastResult = useHashDiceStore((s) => s.lastResult);

  if (status === 'rolling') {
    return (
      <StageStatus tone="win" live>
        Rolling…
      </StageStatus>
    );
  }
  if (lastResult == null) {
    return <StageStatus>Ready</StageStatus>;
  }

  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Won +${formatMoney(lastResult.amount)}</StageStatus>
  ) : (
    <StageStatus tone="loss">Lost -${formatMoney(lastResult.amount)}</StageStatus>
  );
}

function ReelTumbler({
  digit,
  isRolling,
  index,
  spinCount,
}: {
  digit: string;
  isRolling: boolean;
  index: number;
  spinCount: number;
}) {
  // Mechanical slot reel tape containing a sequence of digits ending on target `digit`
  const [strip, setStrip] = useState<string[]>([digit]);
  const [isSpinning, setIsSpinning] = useState(false);
  const lastTargetDigitRef = useRef(digit);
  const lastHandledSpinRef = useRef(0);

  // Staggered stop timing per reel (reel 0 stops at 380ms, reel 4 stops at 680ms)
  // Well within the 950ms ROLL_DURATION_MS, guaranteeing all reels complete their full spin
  const reelDurationMs = 380 + index * 75;
  const reelDurationSec = reelDurationMs / 1000;

  useEffect(() => {
    // 1. When idle: ensure isSpinning is false and digit stays steady
    if (!isRolling) {
      setIsSpinning(false);
      if (digit !== lastTargetDigitRef.current) {
        lastTargetDigitRef.current = digit;
        setStrip([digit]);
      }
      return;
    }

    // 2. When rolling: trigger full tumble animation once per spinCount
    if (spinCount === lastHandledSpinRef.current && isSpinning) {
      return;
    }
    lastHandledSpinRef.current = spinCount;
    lastTargetDigitRef.current = digit;

    // Generate tumbling strip of 11 random digits ending on target `digit`
    const randomDigits = Array.from({ length: 10 }, () =>
      String(Math.floor(Math.random() * 10)),
    );
    setStrip((prev) => [prev[prev.length - 1] || digit, ...randomDigits, digit]);
    setIsSpinning(true);

    const timer = setTimeout(() => {
      setIsSpinning(false);
    }, reelDurationMs);

    return () => clearTimeout(timer);
  }, [isRolling, spinCount, digit, index, reelDurationMs]);

  return (
    <div className="relative flex-1 h-full overflow-hidden flex items-center justify-center">
      {/* Tumbling Reel Tape Window */}
      <div className="relative z-10 flex items-center justify-center w-full h-full overflow-hidden">
        <motion.div
          animate={
            isSpinning
              ? {
                y: ['0%', `-${(strip.length - 1) * 100}%`],
                filter: ['blur(0px)', 'blur(1.2px)', 'blur(0.8px)', 'blur(0px)'],
              }
              : { y: `-${(strip.length - 1) * 100}%`, filter: 'blur(0px)' }
          }
          transition={
            isSpinning
              ? {
                duration: reelDurationSec,
                ease: [0.12, 0.75, 0.25, 1.02], // Realistic slot machine deceleration & snap
              }
              : { duration: 0 }
          }
          className="flex flex-col items-center w-full h-full select-none"
        >
          {strip.map((d, i) => (
            <div
              key={i}
              className="flex items-center justify-center w-full h-full shrink-0"
            >
              <span className="font-sans font-black text-3xl frame-sm:text-4xl frame-md:text-5xl text-white tabular-nums tracking-wide drop-shadow-[0_4px_8px_rgba(0,0,0,0.95)]">
                {d}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* =====================================================================
          NUMBERS-SHADOW.PNG OVERLAY
          Curved cylindrical glass & metallic shadow layer on top of each reel
          ===================================================================== */}
      <img
        src={numbersShadowImg}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20 select-none"
      />
    </div>
  );
}

export function HashDiceStage() {
  const status = useHashDiceStore((s) => s.status);
  const target = useHashDiceStore((s) => s.target);
  const mode = useHashDiceStore((s) => s.mode);
  const lastRollFormatted = useHashDiceStore((s) => s.lastRollFormatted);
  const lastResult = useHashDiceStore((s) => s.lastResult);
  const spinCount = useHashDiceStore((s) => s.spinCount);
  const setMode = useHashDiceStore((s) => s.setMode);
  const rollDice = useHashDiceStore((s) => s.rollDice);

  // Synchronously derive display digits to eliminate 1-frame effect lag
  const displayDigits = (lastRollFormatted || '00000').split('');
  const [capPressId, setCapPressId] = useState(0);
  const lastSpinCountRef = useRef(spinCount);

  const isRolling = status === 'rolling';
  const isWin = lastResult?.kind === 'win';

  // Trigger 3D keycap press animation whenever roll starts externally
  useEffect(() => {
    if (isRolling && spinCount !== lastSpinCountRef.current) {
      lastSpinCountRef.current = spinCount;
      setCapPressId((c) => c + 1);
    }
  }, [isRolling, spinCount]);

  const handleTriggerSpin = () => {
    if (isRolling) return;
    lastSpinCountRef.current = spinCount + 1;
    setCapPressId((c) => c + 1);
    rollDice();
  };

  return (
    <div className="relative flex w-full min-h-[540px] frame-wide:min-h-[620px] flex-col items-center justify-center overflow-hidden select-none py-2 px-2">
      <style>{`
        @keyframes spinCapPress {
          0%   { transform: translateY(0);    animation-timing-function: cubic-bezier(0.3, 0, 0.8, 1); }
          35%  { transform: translateY(10px); }
          55%  { transform: translateY(10px); animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1); }
          100% { transform: translateY(0); }
        }
        .spin-cap-pressed {
          animation: spinCapPress 320ms both;
        }
        #spinBtn,
        #spinBtn:focus,
        #spinBtn:focus-visible,
        #spinBtn:active,
        #spinCap,
        #spinCap:focus,
        #spinCap:focus-visible,
        #spinCap:active {
          outline: none !important;
          box-shadow: none !important;
          -webkit-tap-highlight-color: transparent !important;
        }
      `}</style>

      {/* =====================================================================
          CRASH-STYLE AMBIENT GRID & RADIAL games BACKDROP
          ===================================================================== */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-emerald-500/[0.08] blur-3xl pointer-events-none" />

      {/* =====================================================================
          MAIN ARCADE HASHDICE MACHINE
          ===================================================================== */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-[420px] frame-sm:max-w-[460px]">
        {/* Machine Shadow on Floor */}
        <div className="absolute -bottom-4 inset-x-8 h-8 rounded-full bg-black/80 blur-xl pointer-events-none" />

        {/* Machine Frame Container - 770x1092 exact SVG aspect ratio */}
        <div className="relative w-full aspect-[770/1092] flex items-center justify-center">
          {/* Base Machine PNG Image */}
          <img
            src={hashDiceMachineImg}
            alt="HashDice World Arcade Machine"
            className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_20px_35px_rgba(0,0,0,0.8)]"
          />

          {/* ---------------------------------------------------------------
              MARQUEE HEADER GLOW (When Win)
              --------------------------------------------------------------- */}
          {isWin && !isRolling && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.4, 0.85, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="absolute top-[6.5%] inset-x-[9%] h-[8%] rounded-t-xl bg-gradient-to-r from-purple-500/30 via-amber-400/30 to-purple-500/30 pointer-events-none blur-sm"
            />
          )}

          {/* ---------------------------------------------------------------
              MARQUEE HEADER GLOW (When Loss/Bust)
              --------------------------------------------------------------- */}
          {!isWin && lastResult != null && !isRolling && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute top-[6.5%] inset-x-[9%] h-[8%] rounded-t-xl bg-gradient-to-r from-rose-500/25 via-red-600/30 to-rose-500/25 pointer-events-none blur-sm"
            />
          )}

          {/* ---------------------------------------------------------------
              5-REEL DIGITS OVERLAY WITH NUMBER-SHADOW.PNG ON EACH REEL
              --------------------------------------------------------------- */}
          <div
            className="absolute flex items-center justify-center pointer-events-none z-10"
            style={{
              top: '21.06%',
              left: '13.51%',
              width: '73.25%',
              height: '17.40%',
            }}
          >
            {displayDigits.map((digit, idx) => (
              <ReelTumbler
                key={idx}
                digit={digit}
                isRolling={isRolling}
                index={idx}
                spinCount={spinCount}
              />
            ))}
          </div>

          {/* ---------------------------------------------------------------
              ARCADE LEVER (CodePen Style Pull-Down Animation)
              Stick scales down into collar while ball translates down directly to socket
              --------------------------------------------------------------- */}
          <div
            className="absolute cursor-pointer z-20 select-none group"
            style={{
              top: '23.8%',
              right: '1.3%',
              width: '25px',
              height: '52px',
            }}
            onClick={handleTriggerSpin}
            title="Pull lever to Spin!"
          >
            <div className="w-full h-full relative">
              {/* Metallic Stick - anchored at bottom collar (transform-origin: 50% 100%) */}
              <motion.div
                animate={
                  isRolling
                    ? {
                      scaleY: [1, 0.15, 0.1, 0.7, 1.05, 1],
                    }
                    : { scaleY: 1 }
                }
                transition={{
                  duration: 0.75,
                  times: [0, 0.35, 0.5, 0.75, 0.9, 1],
                  ease: 'easeInOut',
                }}
                style={{
                  transformOrigin: '50% 100%',
                }}
                className="absolute bottom-0 inset-x-0 h-[28px] flex items-end justify-center pointer-events-none"
              >
                <img
                  src={leverStickImg}
                  alt=""
                  draggable={false}
                  className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_0_6px_rgba(154,77,255,0.75)] drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                />
              </motion.div>

              {/* Green Spherical Ball - moves vertically down to the collar */}
              <motion.div
                animate={
                  isRolling
                    ? {
                      y: [0, 22, 26, 6, -1.5, 0],
                    }
                    : { y: 0 }
                }
                whileHover={!isRolling ? { y: 2 } : {}}
                whileTap={!isRolling ? { y: 14 } : {}}
                transition={{
                  duration: 0.75,
                  times: [0, 0.35, 0.5, 0.75, 0.9, 1],
                  ease: 'easeInOut',
                }}
                className="absolute top-0 inset-x-0 h-[26px] flex items-center justify-center pointer-events-none"
              >
                <img
                  src={leverBallImg}
                  alt="Arcade Lever"
                  draggable={false}
                  className="w-full h-full object-contain pointer-events-none select-none group-hover:brightness-110 drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)]"
                />
              </motion.div>
            </div>
          </div>

          {/* ---------------------------------------------------------------
              CABINET 3D SPIN BUTTON (Interactive SVG Keycap Press Animation)
              "cap: the only part that moves" - sinks 10px into deck on press
              --------------------------------------------------------------- */}
          <svg
            viewBox="0 0 770 1092"
            className="absolute inset-0 w-full h-full pointer-events-none select-none z-20"
          >
            <defs>
              <linearGradient id="spinTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a866ff" />
                <stop offset="1" stopColor="#7e0cfe" />
              </linearGradient>
              <linearGradient id="spinSide" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5c00c9" />
                <stop offset="1" stopColor="#3a0088" />
              </linearGradient>
            </defs>

            <g
              id="spinBtn"
              strokeLinejoin="round"
              className={cn(
                'pointer-events-auto cursor-pointer transition-opacity group outline-none',
                isRolling ? 'opacity-90 cursor-not-allowed' : 'hover:brightness-110 active:brightness-95',
              )}
              onClick={handleTriggerSpin}
              onPointerDown={handleTriggerSpin}
              aria-label="Spin"
              style={{ outline: 'none' }}
            >
              {/* recessed well (static) */}
              <path
                d="M556 520 H664 L674 580 H546 Z"
                fill="#161919"
                stroke="#161919"
                strokeWidth="14"
              />
              {/* front face: the top face extruded 12px straight down (static) */}
              <path
                d="M562 534 H658 L664 568 H556 Z"
                fill="url(#spinSide)"
                stroke="url(#spinSide)"
                strokeWidth="12"
              />
              {/* bottom-edge separation between top and front face (static, covered when pressed) */}
              <path
                d="M552 562 H668"
                stroke="#2a0066"
                strokeOpacity="0.6"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />

              {/* cap: the only part that moves */}
              <motion.g
                key={capPressId}
                id="spinCap"
                animate={
                  capPressId > 0
                    ? {
                      y: [0, 10, 10, 0],
                    }
                    : { y: 0 }
                }
                transition={{
                  duration: 0.32,
                  times: [0, 0.35, 0.55, 1],
                  ease: [0.3, 0, 0.8, 1],
                }}
                className={capPressId > 0 ? 'spin-cap-pressed' : ''}
              >
                <path
                  d="M562 522 H658 L664 556 H556 Z"
                  fill="url(#spinTop)"
                  stroke="url(#spinTop)"
                  strokeWidth="12"
                />
                <path
                  d="M564 517 H656"
                  stroke="#ffffff"
                  strokeOpacity="0.35"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
                <text
                  x="610"
                  y="547"
                  textAnchor="middle"
                  stroke="none"
                  fontFamily="avertastd, sans-serif"
                  fontWeight="700"
                  fontSize="22"
                  fill="#2a0066"
                  fillOpacity="0.45"
                >
                  SPIN
                </text>
                <text
                  x="610"
                  y="545.5"
                  textAnchor="middle"
                  stroke="none"
                  fontFamily="avertastd, sans-serif"
                  fontWeight="700"
                  fontSize="22"
                  fill="#fafafa"
                >
                  SPIN
                </text>
              </motion.g>
            </g>
          </svg>

          {/* ---------------------------------------------------------------
              CONDITION TOGGLE BUTTONS EMBEDDED IN SERVICE PANEL SLOT (Image 2)
              Aligns with SVG service panel: rect x="112" y="790" width="546" height="96" rx="16"
              --------------------------------------------------------------- */}
          <div
            className="absolute z-20 flex items-center justify-center rounded-[16px] p-1 frame-sm:p-1.5 shadow-inner bg-[#16191a]/80 border border-white/5"
            style={{
              top: '72.34%',
              left: '14.55%',
              width: '70.91%',
              height: '8.79%',
            }}
          >
            <button
              type="button"
              onClick={() => setMode('under')}
              disabled={isRolling}
              className={cn(
                'flex-1 h-full rounded-[10px] text-xs frame-sm:text-sm font-extrabold transition-all flex items-center justify-center',
                mode === 'under'
                  ? 'bg-[#39414d] text-white shadow-sm'
                  : 'text-[#8a94a2] hover:text-white',
              )}
            >
              Low &lt; {target}
            </button>
            <button
              type="button"
              onClick={() => setMode('over')}
              disabled={isRolling}
              className={cn(
                'flex-1 h-full rounded-[10px] text-xs frame-sm:text-sm font-extrabold transition-all flex items-center justify-center',
                mode === 'over'
                  ? 'bg-[#39414d] text-white shadow-sm'
                  : 'text-[#8a94a2] hover:text-white',
              )}
            >
              High &gt; {target > 0 ? target - 1 : 49999}
            </button>
          </div>
        </div>
      </div>

      <StageResultToast
        show={!!lastResult && status === 'idle'}
        resultKey={`${spinCount}-${lastResult?.kind}-${lastResult?.roll}-${lastResult?.amount}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Won' : 'Lost'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `${lastResult?.multiplier.toFixed(2)}x Payout` : '0.00x'}
      />
    </div>
  );
}
