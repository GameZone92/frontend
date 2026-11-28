import { memo, useRef, useState, useEffect } from 'react';
import { useDrillStore } from '../store/drillStore';
import { formatMoney, formatMultiplier } from '../../core';
import { StageStatus } from '../../core/frame/StageStatus';
import { StageResultToast } from '../../core/frame/StageResultToast';
import { DRILLS_CONFIG, DRILL_IDS } from '../utils/drill';

export function DrillStatus() {
  const status = useDrillStore((s) => s.status);
  const chosenDrill = useDrillStore((s) => s.chosenDrill);
  const depth = useDrillStore((s) => s.activeDepths[chosenDrill] ?? 0);
  const lastResult = useDrillStore((s) => s.lastResult);

  if (status === 'drilling') {
    return (
      <StageStatus tone="info" live>
        {depth === 0 ? 'Spooling Drills...' : 'Drilling Deep...'}
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    return lastResult.outcome === 'win' ? (
      <StageStatus tone="win">Target Cleared · Win ${formatMoney(lastResult.payout)}</StageStatus>
    ) : (
      <StageStatus tone="loss">Drill Crashed at {formatMultiplier(lastResult.chosenMultiplier)}</StageStatus>
    );
  }
  return <StageStatus>Ready to Drill</StageStatus>;
}

/**
 * High-Impact Animated Drill Rig Graphic
 * Features rounded metallic power head with glowing bumper bar,
 * heavy steel collar plate, and wide stepped fluted conical auger bit.
 */
function DrillHeadGraphic({
  shape,
  color,
  isDrilling,
  isCrashed,
  isWinner,
  isRevving,
}: {
  shape: 'diamond' | 'circle' | 'triangle';
  color: string;
  isDrilling: boolean;
  isCrashed: boolean;
  isWinner: boolean;
  isRevving?: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col items-center select-none ${
        isRevving ? 'animate-[drill-vibrate_0.08s_ease-in-out_infinite]' : ''
      }`}
    >
      {/* Upper Motor Power Head */}
      <div
        className={`relative z-20 flex h-14 w-24 flex-col items-center justify-center rounded-t-3xl rounded-b-xl border border-slate-600/60 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 shadow-2xl transition-all ${
          isWinner
            ? 'ring-2 ring-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.8)]'
            : isCrashed
              ? 'opacity-85 grayscale ring-1 ring-red-500/60'
              : ''
        }`}
      >
        {/* Metallic top arch rim highlight */}
        <div className="absolute top-1 inset-x-3 h-1 rounded-full bg-white/20 blur-[0.5px]" />

        {/* Center Recessed Cavity for Shape Indicator */}
        <div className="flex size-9 items-center justify-center rounded-full border-2 border-slate-900 bg-slate-950/90 shadow-inner">
          {shape === 'diamond' && (
            <svg viewBox="0 0 24 24" className="size-5 fill-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]">
              <polygon points="12,2 22,12 12,22 2,12" />
            </svg>
          )}
          {shape === 'circle' && (
            <div className="size-4.5 rounded-full bg-[#f9c230] shadow-[0_0_12px_rgba(249,194,48,0.9)]" />
          )}
          {shape === 'triangle' && (
            <svg viewBox="0 0 24 24" className="size-5 fill-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">
              <polygon points="12,3 22,21 2,21" />
            </svg>
          )}
        </div>

        {/* Bottom Rounded Bumper Bar (matching the yellow cushion in Stake screenshot!) */}
        <div
          style={{
            backgroundColor: color,
            boxShadow: `0 0 14px ${color}`,
          }}
          className="absolute -bottom-1.5 h-3.5 w-20 rounded-full border border-white/30"
        />
      </div>

      {/* Middle Steel Collar Flange Plate */}
      <div className="relative z-10 -mt-0.5 h-3 w-28 rounded-md border-t border-white/20 bg-gradient-to-r from-slate-500 via-slate-300 to-slate-500 shadow-md" />

      {/* Giant Conical Fluted Auger Drill Bit */}
      <div className="relative z-0 -mt-1 flex flex-col items-center">
        <svg
          viewBox="0 0 110 88"
          className={`w-28 h-[74px] drop-shadow-xl origin-center transition-transform ${
            isDrilling ? 'animate-[drill-spin_0.14s_linear_infinite]' : ''
          }`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="tier-steel-light" x1="0" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="25%" stopColor="#94a3b8" />
              <stop offset="55%" stopColor="#e2e8f0" />
              <stop offset="85%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="tier-steel-dark" x1="0" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="40%" stopColor="#475569" />
              <stop offset="70%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="carbide-tip-grad" x1="45" y1="68" x2="65" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="60%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>

          {/* Tier 1 (Top flute) */}
          <polygon points="4,2 106,2 96,18 14,18" fill="url(#tier-steel-light)" />
          <polygon points="14,18 96,18 92,23 18,23" fill="url(#tier-steel-dark)" />

          {/* Tier 2 */}
          <polygon points="14,23 96,23 85,39 25,39" fill="url(#tier-steel-light)" />
          <polygon points="25,39 85,39 80,44 30,44" fill="url(#tier-steel-dark)" />

          {/* Tier 3 */}
          <polygon points="25,44 85,44 74,58 36,58" fill="url(#tier-steel-light)" />
          <polygon points="36,58 74,58 70,63 40,63" fill="url(#tier-steel-dark)" />

          {/* Tier 4 */}
          <polygon points="36,63 74,63 65,74 45,74" fill="url(#tier-steel-light)" />
          <polygon points="45,74 65,74 62,78 48,78" fill="url(#tier-steel-dark)" />

          {/* Carbide Center Tip */}
          <polygon points="46,78 64,78 55,88" fill="url(#carbide-tip-grad)" />

          {/* Flute spiral cutting bevel notches */}
          <path
            d="M 12 6 L 55 18 L 98 6 M 22 27 L 55 39 L 88 27 M 32 48 L 55 58 L 78 48 M 42 66 L 55 74 L 68 66"
            stroke="#1e293b"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
        </svg>

        {/* Dynamic Sparks & Friction Glow during drilling */}
        {isDrilling && (
          <div className="pointer-events-none absolute -bottom-4 flex items-center justify-center">
            {/* Heat glow */}
            <div className="size-12 rounded-full bg-[#f9c230]/60 blur-md animate-pulse" />
            {/* Spark burst ping */}
            <div className="absolute size-16 animate-ping rounded-full bg-[#f9c230]/40" />
            {/* Particle sparks */}
            <svg viewBox="0 0 80 40" className="absolute -bottom-2 w-20 h-10 overflow-visible">
              <circle cx="12" cy="24" r="2" fill="#f9c230" className="animate-bounce" />
              <circle cx="68" cy="22" r="2" fill="#f97316" className="animate-bounce" />
              <circle cx="20" cy="32" r="1.5" fill="#fff" />
              <circle cx="60" cy="30" r="1.5" fill="#fef08a" />
              <line x1="26" y1="16" x2="10" y2="30" stroke="#f9c230" strokeWidth="1.6" />
              <line x1="54" y1="16" x2="70" y2="32" stroke="#f97316" strokeWidth="1.6" />
            </svg>
          </div>
        )}

        {/* Smoke puff on crash */}
        {isCrashed && (
          <div className="pointer-events-none absolute -bottom-5 flex flex-col items-center">
            <span className="text-sm">💨</span>
            <span className="text-[10px] font-mono font-black text-rose-400 tracking-wider">HALTED</span>
          </div>
        )}

        {/* Victory Starburst on winning drill */}
        {isWinner && (
          <div className="pointer-events-none absolute -bottom-5 flex items-center justify-center">
            <span className="text-[10px] font-mono font-black text-emerald-300 tracking-wider">CLEARED</span>
          </div>
        )}
      </div>
    </div>
  );
}

export const DrillStage = memo(function DrillStage() {
  const status = useDrillStore((s) => s.status);
  const target = useDrillStore((s) => s.target);
  const chosenDrill = useDrillStore((s) => s.chosenDrill);
  const setChosenDrill = useDrillStore((s) => s.setChosenDrill);
  const activeMultipliers = useDrillStore((s) => s.activeMultipliers);
  const activeDepths = useDrillStore((s) => s.activeDepths);
  const activeCrashed = useDrillStore((s) => s.activeCrashed);
  const activeReachedTarget = useDrillStore((s) => s.activeReachedTarget);
  const lastResult = useDrillStore((s) => s.lastResult);

  const isDrilling = status === 'drilling';
  const isSettled = status === 'settled';
  const isIdle = status === 'idle';

  // Measure dynamic arena container height for responsive center camera tracking
  const arenaRef = useRef<HTMLDivElement>(null);
  const [arenaHeight, setArenaHeight] = useState(520);

  useEffect(() => {
    if (!arenaRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setArenaHeight(entry.contentRect.height);
        }
      }
    });
    observer.observe(arenaRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex flex-1 w-full min-h-[480px] frame-sm:min-h-[540px] frame-wide:min-h-[620px] flex-col items-center justify-center select-none py-1 frame-sm:py-3">
      {/* Result Toast Notification (matching Snakes, Limbo, Mines) */}
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.outcome}-${lastResult?.chosenMultiplier}-${lastResult?.payout}`}
        tone={lastResult?.outcome === 'win' ? 'win' : 'loss'}
        label={lastResult?.outcome === 'win' ? 'TARGET CLEARED!' : 'DRILL CRASHED'}
        value={
          lastResult?.outcome === 'win'
            ? `+$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={
          lastResult?.outcome === 'win'
            ? `${formatMultiplier(lastResult.chosenMultiplier)} (Target ${target.toFixed(2)}x)`
            : `Halted @ ${formatMultiplier(lastResult?.chosenMultiplier ?? 1.0)}`
        }
      />

      {/* Embedded CSS for high-speed drill spin & revving vibration animations */}
      <style>{`
        @keyframes drill-spin {
          0% { transform: scaleX(1); }
          25% { transform: scaleX(0.74); }
          50% { transform: scaleX(1); }
          75% { transform: scaleX(0.74); }
          100% { transform: scaleX(1); }
        }
        @keyframes drill-vibrate {
          0%, 100% { transform: translateY(0); }
          25% { transform: translateY(-1.5px); }
          50% { transform: translateY(1px); }
          75% { transform: translateY(-0.5px); }
        }
      `}</style>

      {/* =========================================================================
          SUBTERRANEAN MINING ARENA
          Sleek dark arena matching original Stake Drill aesthetic:
          - Initial load resting position at top (Image 2)
          - Camera tracks chosen drill in center, other 2 drills move up/down (Image 1)
          - Excavated dark tunnels start from top: 0 and extend to drill tips
          ========================================================================= */}
      <div
        ref={arenaRef}
        className="relative flex flex-1 w-full min-h-[460px] frame-sm:min-h-[500px] frame-wide:min-h-[580px] max-w-[820px] flex-col overflow-hidden rounded-2xl border border-(--g-border) shadow-2xl"
      >
        {/* 3 Vertical Shaft Columns spanning full height of the arena */}
        <div className="relative z-10 grid flex-1 w-full grid-cols-3 px-2 frame-sm:px-4">
          {DRILL_IDS.map((id) => {
            const config = DRILLS_CONFIG[id];
            const isSelected = chosenDrill === id;
            const multiplier = activeMultipliers[id] ?? 1.0;
            const isCrashed = activeCrashed[id] ?? false;
            const hasReached = activeReachedTarget[id] ?? false;
            const isWinner = isSettled && hasReached && isSelected;

            // Camera Tracking Mechanics:
            // 1. Initial idle resting position: startTop = 72px (directly below pill)
            // 2. During drilling: chosen drill glides down to centerTop (~44% of arena) and stays locked there!
            // 3. Other drills move up or down relative to chosen drill based on log multiplier delta.
            const startTop = 72;
            const centerTop = Math.max(startTop, arenaHeight * 0.44);
            const transitionProgress = isIdle
              ? 0
              : Math.min(1, Math.max(0, (activeDepths[chosenDrill] ?? 0) / 8));
            const chosenY = startTop + (centerTop - startTop) * transitionProgress;

            const mSelf = activeMultipliers[id] ?? 1.0;
            const mChosen = activeMultipliers[chosenDrill] ?? 1.0;
            const logSelf = Math.log(Math.max(1.0, mSelf));
            const logChosen = Math.log(Math.max(1.0, mChosen));
            const logDiff = logSelf - logChosen;

            // Relative vertical position: 380px per unit of log delta
            const drillY = isIdle ? startTop : chosenY + logDiff * 380;
            const drillHeight = 142;
            const tunnelBottom = drillY + drillHeight;

            const isFullThrough = !isIdle && tunnelBottom >= arenaHeight;
            const isOffTop = !isIdle && tunnelBottom <= 0;

            return (
              <div
                key={id}
                onClick={() => {
                  if (status !== 'drilling') setChosenDrill(id);
                }}
                className={`relative flex flex-col items-center justify-start size-full ${
                  status !== 'drilling' ? 'cursor-pointer' : ''
                }`}
              >
                {/* Excavated Dark Rock Tunnel:
                    Starts at top: 0 (all the way to the top of the container behind the pill!).
                    In idle state, rounds off right below the drill (Image 2).
                    During drilling, if deeper than screen, cuts 100% through (Image 1). */}
                {!isOffTop && (
                  <div
                    style={{
                      height: isIdle
                        ? `${startTop + drillHeight}px`
                        : isFullThrough
                          ? '100%'
                          : `${Math.max(startTop + drillHeight, tunnelBottom)}px`,
                    }}
                    className={`absolute top-0 w-22 min-[420px]:w-26 min-[420px]:w-28 frame-sm:w-36 bg-(--g-bg) shadow-inner transition-[height] duration-75 border-x border-(--g-border) ${
                      isFullThrough ? 'rounded-none' : 'rounded-b-[48px]'
                    }`}
                  />
                )}

                {/* Top Multiplier Pill Badge (Floating at top-4 above the shaft) */}
                <div className="relative z-30 pt-4 w-full flex justify-center">
                  <button
                    type="button"
                    disabled={status === 'drilling'}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (status !== 'drilling') setChosenDrill(id);
                    }}
                    className={`h-8 min-[420px]:h-9 w-20 min-[420px]:w-24 min-[420px]:w-26 frame-sm:w-32 rounded-full flex items-center justify-center font-bold text-xs frame-sm:text-sm tracking-wide shadow-md transition-all ${
                      isWinner
                        ? 'bg-emerald-400 text-slate-950 font-black ring-2 ring-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.7)]'
                        : isCrashed && isSelected
                          ? 'bg-[#e11d48] text-white font-black shadow-[0_0_20px_rgba(225,29,72,0.6)]'
                          : isDrilling || isSettled
                            ? isSelected
                              ? `${config.bgPillClass ?? 'bg-[#f9c230] text-slate-950'} font-black shadow-lg`
                              : 'bg-(--g-surface-3) text-(--g-muted)'
                            : isSelected
                              ? `${config.bgPillClass ?? 'bg-[#f9c230] text-slate-950'} font-black shadow-lg`
                              : 'bg-(--g-surface-3) text-(--g-muted) hover:text-(--g-fg) hover:bg-(--g-surface-3)/80 cursor-pointer'
                    }`}
                  >
                    {status === 'idle' ? '0.00x' : `${multiplier.toFixed(2)}x`}
                  </button>
                </div>

                {/* Animated Drill Rig */}
                {!isOffTop && drillY < arenaHeight + 80 && (
                  <div
                    style={{
                      top: `${drillY}px`,
                    }}
                    className="absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-[top] duration-75 pointer-events-none scale-[0.72] min-[420px]:scale-85 min-[420px]:scale-90 frame-sm:scale-100 origin-top"
                  >
                    <DrillHeadGraphic
                      shape={config.shape}
                      color={config.color}
                      isDrilling={isDrilling && !isCrashed}
                      isCrashed={isCrashed}
                      isWinner={isWinner}
                      isRevving={isDrilling && (activeDepths[id] ?? 0) === 0}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
