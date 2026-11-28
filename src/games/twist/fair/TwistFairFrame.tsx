import { type FairFrameProps } from '../../core';
import type { TwistFairResult } from '../types';
import { getRingMultiplier, getSymbolStepMultiplier, TWIST_RINGS } from '../utils/twist';
import {
  FacetedDiamondGraphic,
  FacetedEmeraldGraphic,
  FacetedAmberGraphic,
  FacetedGreyGraphic,
} from '../components/TwistStage';
import { TwistGemIcon } from '../components/TwistGemIcon';

const START_ANGLE = -74;
const CENTER_X = 250;
const CENTER_Y = 250;
const CHEV_DEG = 4.5;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polar(r: number, angleDeg: number) {
  const rad = degToRad(angleDeg);
  return {
    x: CENTER_X + r * Math.cos(rad),
    y: CENTER_Y + r * Math.sin(rad),
  };
}

function getChevronSectorPath(
  rIn: number,
  rOut: number,
  rMid: number,
  segIdx: number,
  totalSectors: number,
  startAngle: number,
  span: number,
): string {
  const thetaStart = startAngle + segIdx * span;
  const thetaEnd = thetaStart + span;

  // Start boundary: if first segment (at 12 o'clock), start edge is flat radial under badges
  const pStartIn =
    segIdx === 0
      ? polar(rIn, thetaStart)
      : polar(rIn, thetaStart - CHEV_DEG / 2);
  const pStartMid =
    segIdx === 0 ? null : polar(rMid, thetaStart + CHEV_DEG / 2);
  const pStartOut =
    segIdx === 0
      ? polar(rOut, thetaStart)
      : polar(rOut, thetaStart - CHEV_DEG / 2);

  // End boundary: arrow pointing forward (clockwise)
  const isLastSeg = segIdx === totalSectors - 1;
  const pEndOut =
    isLastSeg ? polar(rOut, thetaEnd) : polar(rOut, thetaEnd - CHEV_DEG / 2);
  const pEndMid =
    isLastSeg ? null : polar(rMid, thetaEnd + CHEV_DEG / 2);
  const pEndIn =
    isLastSeg ? polar(rIn, thetaEnd) : polar(rIn, thetaEnd - CHEV_DEG / 2);

  const largeArc = span > 180 ? 1 : 0;

  let d = `M ${pStartIn.x} ${pStartIn.y} `;

  if (pStartMid) {
    d += `L ${pStartMid.x} ${pStartMid.y} `;
  }
  d += `L ${pStartOut.x} ${pStartOut.y} `;
  d += `A ${rOut} ${rOut} 0 ${largeArc} 1 ${pEndOut.x} ${pEndOut.y} `;

  if (pEndMid) {
    d += `L ${pEndMid.x} ${pEndMid.y} `;
  }
  d += `L ${pEndIn.x} ${pEndIn.y} `;
  d += `A ${rIn} ${rIn} 0 ${largeArc} 0 ${pStartIn.x} ${pStartIn.y} Z`;

  return d;
}

function getTextTransform(rMid: number, angleDeg: number) {
  const pt = polar(rMid, angleDeg);
  let rot = angleDeg + 90;
  if (rot > 90 && rot < 270) {
    rot += 180;
  }
  return { pt, rot };
}

const RINGS = [
  {
    id: 'amethyst' as const,
    rIn: 184,
    rOut: 236,
    rMid: 210,
    activeColor: '#b388ff',
    trackBg: '#2a3033',
    labels: TWIST_RINGS.amethyst.labels,
    sectors: 8,
    sectorSpan: 328 / 8,
  },
  {
    id: 'amber' as const,
    rIn: 130,
    rOut: 178,
    rMid: 154,
    activeColor: '#f97316',
    trackBg: '#2a3033',
    labels: TWIST_RINGS.amber.labels,
    sectors: 6,
    sectorSpan: 328 / 6,
  },
  {
    id: 'emerald' as const,
    rIn: 80,
    rOut: 124,
    rMid: 102,
    activeColor: '#00e575',
    trackBg: '#2a3033',
    labels: TWIST_RINGS.emerald.labels,
    sectors: 4,
    sectorSpan: 328 / 4,
  },
];

export function TwistFairFrame({ snapshot }: FairFrameProps<TwistFairResult>) {
  const result = snapshot?.result || ({} as TwistFairResult);
  const isCashedOut =
    (result.status === 'settled' || snapshot.outcome === 'win') &&
    (Number(snapshot.payout) > 0 || Number(result.payout) > 0);
  const lastSymbol =
    result.symbol ||
    (result.spins && result.spins.length > 0
      ? result.spins[result.spins.length - 1]?.symbol
      : null);
  const finalLevels = result.finalLevels || { emerald: 0, amber: 0, amethyst: 0 };
  const isSkull = lastSymbol === 'dark_gem';
  const isBust = isSkull && finalLevels.emerald === 0 && finalLevels.amber === 0 && finalLevels.amethyst === 0;

  const rawMult = isCashedOut
    ? (result.cashoutMultiplier ?? snapshot.multiplier ?? 0)
    : (result.hitMultiplier ?? 0);
  const multiplier = Math.max(0, rawMult);

  const hitMult = result.hitMultiplier ?? 0;
  const cashoutMult = result.cashoutMultiplier ?? 0;
  const isLatestCashout =
    hitMult > 0 && cashoutMult > 0 && hitMult === cashoutMult && multiplier === hitMult;

  const cashoutLabel = isCashedOut
    ? isLatestCashout
      ? 'Cashed Out (Latest Step)'
      : 'Cashed Out (All Rings)'
    : isBust
      ? 'Twist Busted (Loss)'
      : isSkull
        ? 'Skull Penalty (-1 Level)'
        : result.status === 'settled'
          ? 'No Win (Loss)'
          : 'Active Round (In Progress)';

  // Determine prominent center gemstone: when emerald is completed, highlight emerald
  const isEmeraldFull = (finalLevels.emerald ?? 0) >= 4;
  const isAmberFull = (finalLevels.amber ?? 0) >= 6;
  const isAmethystFull = (finalLevels.amethyst ?? 0) >= 8;

  const activeCenterSymbol = isEmeraldFull
    ? 'emerald'
    : isAmberFull
      ? 'amber'
      : isAmethystFull
        ? 'amethyst'
        : (lastSymbol || 'neutral');

  return (
    <div className="flex w-full max-w-[500px] flex-col items-center p-2 sm:p-4 text-center select-none">
      {/* 1. Header Outcome Badge */}
      <div className="flex items-center justify-center gap-2 mb-3">
        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isCashedOut
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : isBust
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
          }`}
        >
          {isCashedOut ? '🏆 ' + cashoutLabel : isBust ? '💥 ' + cashoutLabel : '⚡ ' + cashoutLabel}
        </span>
      </div>

      {/* 2. Mini Clean Interactive Twist Wheel */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
        <svg viewBox="0 0 500 500" className="w-full h-full">
          <defs>
            {/* Gradients for faceted gems */}
            <radialGradient id="fairEmeraldBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fairAmberBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fairAmethystBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="grad-light-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="grad-mid-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="grad-dark-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            <linearGradient id="grad-light-amber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <linearGradient id="grad-mid-amber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="grad-dark-amber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <linearGradient id="grad-light-purple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="100%" stopColor="#d8b4fe" />
            </linearGradient>
            <linearGradient id="grad-mid-purple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="grad-dark-purple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7e22ce" />
              <stop offset="100%" stopColor="#581c87" />
            </linearGradient>
          </defs>

          {/* Base metallic background plate */}
          <circle cx="250" cy="250" r="240" fill="#181d20" stroke="#2d3539" strokeWidth="3" />
          <circle cx="250" cy="250" r="238" fill="#20272a" stroke="#2d3539" strokeWidth="1" opacity="0.6" />
          <circle cx="250" cy="250" r="76" fill="#101518" stroke="#2d3539" strokeWidth="2.5" />

          {/* 3 Rings */}
          {RINGS.map((ring) => {
            const activeLevel = finalLevels[ring.id] ?? 0;
            const isCompleted = activeLevel >= ring.sectors;

            return (
              <g key={ring.id}>
                {Array.from({ length: ring.sectors }).map((_, idx) => {
                  const isActive = idx < activeLevel;
                  const path = getChevronSectorPath(
                    ring.rIn,
                    ring.rOut,
                    ring.rMid,
                    idx,
                    ring.sectors,
                    START_ANGLE,
                    ring.sectorSpan,
                  );

                  return (
                    <path
                      key={idx}
                      d={path}
                      fill={isActive ? ring.activeColor : ring.trackBg}
                      stroke="#181d20"
                      strokeWidth="2.5"
                      style={{
                        filter: isCompleted && isActive ? `drop-shadow(0 0 4px ${ring.activeColor})` : undefined,
                      }}
                    />
                  );
                })}

                {/* Grooves */}
                <circle cx="250" cy="250" r={ring.rIn} fill="none" stroke="#181d20" strokeWidth="2.5" />
                <circle cx="250" cy="250" r={ring.rOut} fill="none" stroke="#181d20" strokeWidth="2.5" />

                {/* Soft, creative luminous energy flow when ring is completed (clean & smooth, no dashed clutter) */}
                {isCompleted && (
                  <g pointerEvents="none">
                    {/* Continuous subtle neon perimeter glow */}
                    <circle
                      cx="250"
                      cy="250"
                      r={ring.rOut}
                      fill="none"
                      stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                      strokeWidth={1.8}
                      opacity={0.45}
                    />

                    {/* Single soft graceful glowing energy beam smoothly gliding around the ring */}
                    <g
                      className="animate-spin"
                      style={{
                        transformOrigin: '250px 250px',
                        animationDuration: '18s',
                        animationTimingFunction: 'linear',
                      }}
                    >
                      <circle
                        cx="250"
                        cy="250"
                        r={ring.rOut}
                        fill="none"
                        stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                        strokeDasharray={`${Math.round(2 * Math.PI * ring.rOut * 0.28)} ${Math.round(2 * Math.PI * ring.rOut * 0.72)}`}
                        style={{
                          filter: `drop-shadow(0 0 8px ${ring.id === 'emerald' ? 'rgba(0, 229, 117, 0.85)' : ring.id === 'amber' ? 'rgba(255, 145, 0, 0.85)' : 'rgba(192, 132, 252, 0.85)'})`,
                          opacity: 0.95,
                        }}
                      />
                    </g>

                    {/* Inner subtle resting glow */}
                    <circle
                      cx="250"
                      cy="250"
                      r={ring.rIn}
                      fill="none"
                      stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                      strokeWidth={1.5}
                      opacity={0.35}
                    />
                  </g>
                )}

                {/* Multiplier Labels */}
                {ring.labels.map((label, idx) => {
                  const midAngle = START_ANGLE + (idx + 0.5) * ring.sectorSpan;
                  const { pt, rot } = getTextTransform(ring.rMid, midAngle);
                  const isAchieved = idx < activeLevel;

                  let displayLabel: string = label;
                  let subLabel: string | null = null;
                  const isLastSector = idx === ring.sectors - 1;

                  if (isLastSector && isAchieved) {
                    const extraHits = Math.max(0, activeLevel - ring.sectors);
                    const stepMult = getSymbolStepMultiplier(ring.id, ring.sectors);
                    const bonusAccum = (1 + extraHits) * stepMult;
                    const dynamicTotal = getRingMultiplier(ring.id, activeLevel);
                    displayLabel = ring.id === 'amethyst' && extraHits === 0 ? '500X' : `+${bonusAccum.toFixed(1)}X`;
                    if (extraHits > 0) {
                      subLabel = `Tot ${dynamicTotal.toFixed(dynamicTotal >= 100 ? 0 : 1)}X`;
                    }
                  }

                  return (
                    <text
                      key={idx}
                      x={pt.x}
                      y={pt.y + (subLabel ? 0 : 4)}
                      textAnchor="middle"
                      transform={`rotate(${rot}, ${pt.x}, ${pt.y})`}
                      className="font-sans select-none pointer-events-none"
                      fill={isAchieved ? '#0b0f12' : '#64748b'}
                      style={{
                        fontWeight: 900,
                        fontStyle: 'italic',
                        fontSize: ring.id === 'emerald' ? '12px' : ring.id === 'amber' ? '11px' : '10px',
                      }}
                    >
                      {subLabel ? (
                        <>
                          <tspan x={pt.x} dy="-2">{displayLabel}</tspan>
                          <tspan
                            x={pt.x}
                            dy="9"
                            style={{
                              fontSize: '8px',
                              fontWeight: 800,
                              fill: '#0b0f12',
                            }}
                          >
                            {subLabel}
                          </tspan>
                        </>
                      ) : (
                        displayLabel
                      )}
                    </text>
                  );
                })}
              </g>
            );
          })}

          {/* 12 o'clock gemstone indicators with faceted gems */}
          {/* Amethyst (Outer Ring, y=40) */}
          <g transform="translate(250, 40)">
            <circle cx="0" cy="0" r="26" fill="url(#fairAmethystBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedDiamondGraphic />
            </g>
          </g>

          {/* Amber (Middle Ring, y=98) */}
          <g transform="translate(250, 98)">
            <circle cx="0" cy="0" r="26" fill="url(#fairAmberBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedAmberGraphic />
            </g>
          </g>

          {/* Emerald (Inner Ring, y=150) */}
          <g transform="translate(250, 150)">
            <circle cx="0" cy="0" r="26" fill="url(#fairEmeraldBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedEmeraldGraphic />
            </g>
          </g>

          {/* Center Reel Tumbler Symbol with rich faceted gemstone & glow */}
          <circle cx="250" cy="250" r="48" fill="#0b0f12" stroke={isEmeraldFull ? '#00e575' : '#2d3539'} strokeWidth={isEmeraldFull ? 3 : 2.5} style={{ filter: isEmeraldFull ? 'drop-shadow(0 0 10px rgba(0, 229, 117, 0.6))' : undefined }} />
          <g transform="translate(250, 250)">
            {activeCenterSymbol === 'emerald' ? (
              <g transform="scale(0.72) translate(-50, -50)">
                <FacetedEmeraldGraphic />
              </g>
            ) : activeCenterSymbol === 'amber' ? (
              <g transform="scale(0.72) translate(-50, -50)">
                <FacetedAmberGraphic />
              </g>
            ) : activeCenterSymbol === 'amethyst' ? (
              <g transform="scale(0.72) translate(-50, -50)">
                <FacetedDiamondGraphic />
              </g>
            ) : activeCenterSymbol === 'dark_gem' ? (
              <foreignObject x="-24" y="-24" width="48" height="48">
                <div className="w-full h-full flex items-center justify-center">
                  <TwistGemIcon symbol="dark_gem" size={38} />
                </div>
              </foreignObject>
            ) : (
              <g transform="scale(0.72) translate(-50, -50)">
                <FacetedGreyGraphic />
              </g>
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
