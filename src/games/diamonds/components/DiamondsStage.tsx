import { memo } from 'react';
import { useDiamondsStore } from '../store/diamondsStore';
import { formatMoney, formatMultiplier } from '../../core';
import { StageStatus } from '../../core/frame/StageStatus';
import { StageResultToast } from '../../core/frame/StageResultToast';
import { DiamondsGemGraphic } from './DiamondsGemGraphic';
import { DiamondsPaytable } from './DiamondsPaytable';
import type { DiamondColor } from '../types';

/** Ready / Dealing / Win status pill for the stage header */
export function DiamondsStatus() {
  const status = useDiamondsStore((s) => s.status);
  const lastResult = useDiamondsStore((s) => s.lastResult);

  if (status === 'rolling') {
    return (
      <StageStatus tone="info" live>
        Dealing Diamonds...
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    if (lastResult.multiplier >= 2.0) {
      return (
        <StageStatus tone="win">
          {lastResult.combinationName} · Win ${formatMoney(lastResult.payout)}
        </StageStatus>
      );
    }
    if (lastResult.multiplier > 0) {
      return (
        <StageStatus tone="info">
          {lastResult.combinationName} · Return ${formatMoney(lastResult.payout)}
        </StageStatus>
      );
    }
    return <StageStatus tone="loss">No Match · 0.00x</StageStatus>;
  }
  return <StageStatus>Ready to Play</StageStatus>;
}

interface PedestalTheme {
  top: string;
  front: string;
  rim: string;
  glow: string;
}

const PEDESTAL_THEMES: Record<DiamondColor | 'neutral', PedestalTheme> = {
  yellow: {
    top: '#b48a04',
    front: '#785302',
    rim: '#eab308',
    glow: 'rgba(234, 179, 8, 0.6)',
  },
  pink: {
    top: '#be185d',
    front: '#831843',
    rim: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.6)',
  },
  green: {
    top: '#059669',
    front: '#064e3b',
    rim: '#10b981',
    glow: 'rgba(16, 185, 129, 0.6)',
  },
  red: {
    top: '#dc2626',
    front: '#991b1b',
    rim: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.6)',
  },
  cyan: {
    top: '#0891b2',
    front: '#155e75',
    rim: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.6)',
  },
  purple: {
    top: '#9333ea',
    front: '#6b21a8',
    rim: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.6)',
  },
  blue: {
    top: '#2563eb',
    front: '#1e40af',
    rim: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.6)',
  },
  neutral: {
    top: 'color-mix(in oklab, var(--g-surface-2) 75%, white)',
    front: 'var(--g-surface-2)',
    rim: 'color-mix(in oklab, var(--g-surface-2) 75%, black)',
    glow: 'transparent',
  },
};

export const DiamondsStage = memo(function DiamondsStage() {
  const status = useDiamondsStore((s) => s.status);
  const diamonds = useDiamondsStore((s) => s.diamonds);
  const revealedCount = useDiamondsStore((s) => s.revealedCount);
  const lastResult = useDiamondsStore((s) => s.lastResult);
  const bet = useDiamondsStore((s) => s.betInput);

  const isRolling = status === 'rolling';
  const isSettled = status === 'settled';

  const matchedIndices = isSettled && lastResult ? lastResult.matchedIndices : [];
  const currentCombination = isSettled && lastResult ? lastResult.combination : null;

  return (
    <div className="relative flex flex-1 w-full min-h-[460px] frame-sm:min-h-[520px] frame-wide:min-h-[580px] flex-col items-center justify-between py-2 frame-sm:py-4 select-none">
      {/* Result Toast Notification (matching all other games in the app) */}
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.combination}-${lastResult?.multiplier}-${lastResult?.payout}`}
        tone={
          lastResult?.multiplier && lastResult.multiplier >= 10
            ? 'gold'
            : lastResult?.multiplier && lastResult.multiplier >= 2.0
              ? 'win'
              : 'loss'
        }
        label={
          lastResult?.multiplier && lastResult.multiplier >= 2.0
            ? lastResult.combinationName.toUpperCase()
            : lastResult?.multiplier && lastResult.multiplier > 0
              ? 'PARTIAL RETURN'
              : 'NO MATCH'
        }
        value={
          lastResult?.payout && lastResult.payout > 0
            ? `+$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={formatMultiplier(lastResult?.multiplier ?? 0)}
      />

      {/* Embedded CSS for Dealing and Sparkle Animations */}
      <style>{`
        @keyframes gem-drop {
          0% {
            opacity: 0;
            transform: translateY(-40px) scale(0.65) rotate(-10deg);
          }
          70% {
            opacity: 1;
            transform: translateY(4px) scale(1.06) rotate(2deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1) rotate(0deg);
          }
        }
        @keyframes sparkle-twinkle {
          0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(45deg); }
        }
      `}</style>

      {/* =========================================================================
          DIAMONDS STAGE ARENA
          Sleek layout matching Stake Diamonds and Snakes stage
          ========================================================================= */}
      <div className="relative flex flex-1 w-full max-w-[840px] flex-col justify-between p-2 frame-sm:p-4">
        {/* TOP SECTION: Stake-style Vertical Paytable & Floating Profit/Chance Tooltip */}
        <div className="relative w-full mb-4">
          <DiamondsPaytable
            currentCombination={currentCombination}
            diamonds={diamonds}
            bet={bet}
            isSettled={isSettled}
          />
        </div>

        {/* BOTTOM SECTION: 5 Isometric Pedestals (Empty on load, gems drop when bet placed) */}
        <div className="relative z-10 grid w-full grid-cols-5 gap-1 min-[400px]:gap-2 frame-sm:gap-3.5 items-end justify-center pt-6 pb-2">
          {[0, 1, 2, 3, 4].map((index) => {
            const color = diamonds[index];
            const isRevealed = Boolean(color && index < revealedCount);
            const isMatched = isSettled && matchedIndices.includes(index);
            const isDim = isSettled && matchedIndices.length > 0 && !isMatched;

            // Pedestal theme: matching color on win, dark slate when unmatched or empty
            const pedestalTheme =
              isRevealed && isMatched && color
                ? PEDESTAL_THEMES[color] ?? PEDESTAL_THEMES.neutral
                : PEDESTAL_THEMES.neutral;

            return (
              <div
                key={index}
                className="relative flex flex-col items-center justify-end group transition-all duration-300"
              >
                {/* Floating Gem with smooth drop animation (only appears when revealed) */}
                <div className="relative z-10 flex items-center justify-center -mb-3 frame-sm:-mb-5 frame-wide:-mb-6 transition-transform duration-300">
                  {isRevealed && color ? (
                    <div
                      style={{
                        animation: isRolling
                          ? 'gem-drop 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both'
                          : undefined,
                      }}
                      className="relative flex items-center justify-center"
                    >
                      <DiamondsGemGraphic
                        color={color}
                        isWinning={isMatched}
                        dim={isDim}
                        className="w-16 h-16 min-[400px]:w-20 min-[400px]:h-20 frame-sm:w-[104px] frame-sm:h-[104px] frame-wide:w-[114px] frame-wide:h-[114px]"
                      />

                      {/* Golden Sparkle Star on Win */}
                      {isMatched && (
                        <div
                          style={{ animation: 'sparkle-twinkle 1.8s ease-in-out infinite' }}
                          className="pointer-events-none absolute -top-1 -right-1 text-yellow-300 text-sm frame-sm:text-lg select-none"
                        >
                          ✦
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Blank spacer preserving pedestal alignment before bet / deal */
                    <div className="w-16 h-16 min-[400px]:w-20 min-[400px]:h-20 frame-sm:w-[104px] frame-sm:h-[104px] frame-wide:w-[114px] frame-wide:h-[114px] pointer-events-none" />
                  )}
                </div>

                {/* Isometric 3D Pedestal Table SVG (matching Stake Diamonds layout) */}
                <svg
                  viewBox="0 0 120 54"
                  className="w-full max-w-[140px] drop-shadow-xl transition-all duration-300 select-none"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id={`shadow-${index}`} cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#000000" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="#000000" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Floor contact shadow under the table base */}
                  <ellipse cx="60" cy="51" rx="56" ry="3" fill="rgba(0,0,0,0.4)" />

                  {/* Top isometric table plate (tilted rectangular plane in perspective) */}
                  <polygon
                    points="12,4 108,4 118,26 2,26"
                    fill={pedestalTheme.top}
                    className="transition-colors duration-300"
                  />

                  {/* Top plate light bevel edge highlights */}
                  <line
                    x1="12"
                    y1="4"
                    x2="108"
                    y2="4"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="12"
                    y1="4"
                    x2="2"
                    y2="26"
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="1"
                  />
                  <line
                    x1="108"
                    y1="4"
                    x2="118"
                    y2="26"
                    stroke="rgba(0,0,0,0.2)"
                    strokeWidth="1"
                  />

                  {/* Floating gem drop shadow on the top plate (only when gem is revealed) */}
                  {isRevealed && (
                    <ellipse cx="60" cy="15" rx="30" ry="7" fill={`url(#shadow-${index})`} />
                  )}

                  {/* Front vertical face bevel (solid 3D pedestal thickness) */}
                  <polygon
                    points="2,26 118,26 118,46 2,46"
                    fill={pedestalTheme.front}
                    className="transition-colors duration-300"
                  />

                  {/* Front face side edge highlight */}
                  <line
                    x1="2"
                    y1="26"
                    x2="2"
                    y2="46"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  />

                  {/* Bottom accent rim / base lip */}
                  <polygon
                    points="2,46 118,46 118,50 2,50"
                    fill={pedestalTheme.rim}
                    className="transition-colors duration-300"
                  />

                  {/* Ambient neon rim glow on win */}
                  {isMatched && (
                    <line
                      x1="2"
                      y1="48"
                      x2="118"
                      y2="48"
                      stroke={pedestalTheme.rim}
                      strokeWidth="4"
                      strokeOpacity="0.8"
                      className="blur-[2px]"
                    />
                  )}
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
