import { useMemo, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  GameAsset,
  GroundShadow,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  useGameAsset,
  useSkinVar,
} from '../../core';
import { SPIN_DURATION, useWheelStore } from '../store/wheelStore';
import { WHEEL_COLORS, wheelInk, wheelInkGloss, wheelShine, wheelShineGloss } from '../theme';
import { getMultipliers, multiplierColor, sliceColor } from '../utils/wheel';

const VIEW = 440;
const CENTER = VIEW / 2;
const OUTER_R = 184;
const RING_INNER_R = 168;
const HUB_R = 72;
const RIM_OUT = 210;
const RIM_MID = 197;
const LIGHTS = 24;

const W = WHEEL_COLORS;

/**
 * Renders a skin asset inside the SVG (through a foreignObject), or `fallback`
 * (the built-in drawing) when the slot has no asset.
 */
function SvgSlot({
  slot,
  x,
  y,
  w,
  h,
  data,
  fallback,
}: {
  slot: string;
  x: number;
  y: number;
  w: number;
  h: number;
  data?: Record<string, unknown>;
  fallback: ReactNode;
}) {
  const asset = useGameAsset(slot);
  if (asset == null) return <>{fallback}</>;
  return (
    <foreignObject x={x} y={y} width={w} height={h} style={{ overflow: 'visible' }}>
      <div className="size-full">
        <GameAsset slot={slot} data={data} className="size-full" fallback={null} />
      </div>
    </foreignObject>
  );
}

function fullSlicePath(i: number, segments: number): string {
  const segAngle = (Math.PI * 2) / segments;
  const start = i * segAngle - Math.PI / 2;
  const end = (i + 1) * segAngle - Math.PI / 2;
  const x1 = CENTER + OUTER_R * Math.cos(start);
  const y1 = CENTER + OUTER_R * Math.sin(start);
  const x2 = CENTER + OUTER_R * Math.cos(end);
  const y2 = CENTER + OUTER_R * Math.sin(end);
  return `M ${CENTER} ${CENTER} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${OUTER_R} ${OUTER_R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function ringSlicePath(i: number, segments: number): string {
  const segAngle = (Math.PI * 2) / segments;
  const start = i * segAngle - Math.PI / 2;
  const end = (i + 1) * segAngle - Math.PI / 2;
  const ox1 = CENTER + OUTER_R * Math.cos(start);
  const oy1 = CENTER + OUTER_R * Math.sin(start);
  const ox2 = CENTER + OUTER_R * Math.cos(end);
  const oy2 = CENTER + OUTER_R * Math.sin(end);
  const ix1 = CENTER + RING_INNER_R * Math.cos(start);
  const iy1 = CENTER + RING_INNER_R * Math.sin(start);
  const ix2 = CENTER + RING_INNER_R * Math.cos(end);
  const iy2 = CENTER + RING_INNER_R * Math.sin(end);
  return `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${OUTER_R} ${OUTER_R} 0 0 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${ix2.toFixed(2)} ${iy2.toFixed(2)} A ${RING_INNER_R} ${RING_INNER_R} 0 0 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
}

const fmtMult = (m: number) => {
  if (m === 0) return '0.00x';
  if (m < 10) return `${m.toFixed(2)}x`;
  return `${m.toFixed(2)}x`;
};

/** READY / SPINNING / WIN / BUST pill for the stage header. */
export function WheelStatus() {
  const status = useWheelStore((s) => s.status);
  const lastResult = useWheelStore((s) => s.lastResult);
  if (status === 'spinning') {
    return (
      <StageStatus tone="gold" live>
        Spinning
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

/** Studded lights around the rim. Two interleaved banks chase while spinning. */
function RimLights({ spinning, flat }: { spinning: boolean; flat: boolean }) {
  const reduce = useReducedMotion();
  const chase = spinning && !reduce;
  const bank = (parity: 0 | 1) =>
    Array.from({ length: LIGHTS }, (_, i) => i)
      .filter((i) => i % 2 === parity)
      .map((i) => {
        const a = (i / LIGHTS) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={CENTER + RIM_MID * Math.cos(a)}
            cy={CENTER + RIM_MID * Math.sin(a)}
            r={4.6}
            fill={flat ? W.brass.base : 'url(#wheelLight)'}
            style={{ stroke: wheelInk(55) }}
            strokeWidth={1}
          />
        );
      });
  return (
    <>
      <motion.g
        initial={false}
        animate={{ opacity: chase ? [1, 0.3, 1] : 1 }}
        transition={chase ? { duration: 0.5, repeat: Infinity, ease: 'linear' } : { duration: 0.2 }}
      >
        {bank(0)}
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: chase ? [0.3, 1, 0.3] : 0.6 }}
        transition={chase ? { duration: 0.5, repeat: Infinity, ease: 'linear' } : { duration: 0.2 }}
      >
        {bank(1)}
      </motion.g>
    </>
  );
}

export function WheelStage() {
  const segments = useWheelStore((s) => s.segments);
  const risk = useWheelStore((s) => s.risk);
  const rotation = useWheelStore((s) => s.rotation);
  const status = useWheelStore((s) => s.status);
  const landedSegment = useWheelStore((s) => s.landedSegment);
  const lastResult = useWheelStore((s) => s.lastResult);
  const activeMultipliers = useWheelStore((s) => s.activeMultipliers);

  const multipliers = useMemo(() => {
    if (activeMultipliers && activeMultipliers.length === segments) {
      return activeMultipliers;
    }
    return getMultipliers(risk, segments);
  }, [risk, segments, activeMultipliers]);

  const slices = useMemo(
    () =>
      multipliers.map((m, i) => ({
        fullPath: fullSlicePath(i, segments),
        ringPath: ringSlicePath(i, segments),
        ringFill: sliceColor(m, i, risk),
        interiorFill:
          WHEEL_COLORS.interior[i % 2 === 0 ? 0 : 1],
        multiplier: m,
      })),
    [multipliers, segments, risk],
  );

  const uniqueMults = useMemo(() => {
    const set = new Set(multipliers);
    return Array.from(set).sort((a, b) => a - b);
  }, [multipliers]);

  const flat = useSkinVar('--g-finish', 'glossy') === 'flat';
  const outlineW = Number.parseFloat(useSkinVar('--g-outline-w', '0')) || 0;
  const hasRim = useGameAsset('wheel-rim') != null;
  const artData = { segments, risk };
  // a skin with ink outlines also outlines the slices
  const sliceStroke = outlineW > 0 ? 'var(--g-outline-c)' : wheelInk(38);
  const sliceStrokeW = outlineW > 0 ? outlineW * 0.7 : 0.8;

  const isSpinning = status === 'spinning';
  const showResult = !isSpinning && lastResult != null;
  const reduceMotion = useReducedMotion();

  return (
    <>
      <div
        className="relative w-full max-w-[min(272px,74vw)] frame-sm:max-w-[400px]"
        style={{ perspective: 'var(--g-wheel-perspective, 1100px)' }}
      >
        <div
          className="relative"
          style={{ transform: 'rotateX(calc(18deg * var(--g-tilt)))', transformOrigin: '50% 62%' }}
        >
          <svg
            viewBox={`0 -26 ${VIEW} ${VIEW + 30}`}
            preserveAspectRatio="xMidYMid meet"
            className="relative mx-auto h-auto w-full"
            aria-hidden
          >
            <defs>
              <radialGradient id="wheelHubBase" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.steel.hubBase[0] }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.steel.hubBase[1] }} />
              </radialGradient>
              <radialGradient id="wheelHubDome" cx="0.34" cy="0.28" r="0.85">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.steel.hubDome[0] }} />
                <stop offset="35%" style={{ stopColor: WHEEL_COLORS.steel.hubDome[1] }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.steel.hubDome[2] }} />
              </radialGradient>
              <radialGradient id="wheelCap" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.brass.capHighlight }} />
                <stop offset="45%" style={{ stopColor: W.brass.base }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.brass.capShade }} />
              </radialGradient>
              <linearGradient id="wheelRim" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.steel.rim[0] }} />
                <stop offset="30%" style={{ stopColor: WHEEL_COLORS.steel.rim[1] }} />
                <stop offset="65%" style={{ stopColor: WHEEL_COLORS.steel.rim[2] }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.steel.rim[3] }} />
              </linearGradient>
              <linearGradient id="wheelSide" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.steel.side[0] }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.steel.side[1] }} />
              </linearGradient>
              <radialGradient id="wheelLight" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0%" style={{ stopColor: wheelShine(100) }} />
                <stop offset="40%" style={{ stopColor: W.brass.base }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.brass.lightShade }} />
              </radialGradient>
              <radialGradient id="wheelInterior" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.steel.under }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.interior[1] }} />
              </radialGradient>
              {/* static light from the top-left; stays put while the wheel turns */}
              <radialGradient id="wheelGloss" cx="0.32" cy="0.22" r="0.85">
                <stop offset="0%" style={{ stopColor: wheelShineGloss(34) }} />
                <stop offset="45%" style={{ stopColor: wheelShineGloss(4) }} />
                <stop offset="100%" style={{ stopColor: wheelInkGloss(42) }} />
              </radialGradient>
              <linearGradient id="wheelPointerA" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" style={{ stopColor: wheelShine(100) }} />
                <stop offset="45%" style={{ stopColor: WHEEL_COLORS.brass.pointerHighlight }} />
                <stop offset="100%" style={{ stopColor: W.brass.base }} />
              </linearGradient>
              <linearGradient id="wheelPointerB" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" style={{ stopColor: WHEEL_COLORS.brass.pointerBack[0] }} />
                <stop offset="100%" style={{ stopColor: WHEEL_COLORS.brass.pointerBack[1] }} />
              </linearGradient>
              <filter id="wheelPointerShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow
                  dx="2"
                  dy="5"
                  stdDeviation="3"
                  style={{
                    floodColor: 'var(--g-wheel-ink, black)',
                    floodOpacity: 'calc(0.6 * var(--g-shadow))',
                  }}
                />
              </filter>
            </defs>

            {!hasRim ? (
              <>
                {/* body thickness under the rim */}
                {!flat ? (
                  <>
                    <circle cx={CENTER} cy={CENTER + 16} r={RIM_OUT} fill="url(#wheelSide)" />
                    <circle cx={CENTER} cy={CENTER + 8} r={RIM_OUT} style={{ fill: W.steel.under }} />
                  </>
                ) : null}

                {/* rim: beveled metal ring */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={RIM_OUT}
                  style={flat ? { fill: W.steel.rim[1] } : undefined}
                  fill={flat ? undefined : 'url(#wheelRim)'}
                />
                {!flat ? (
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RIM_OUT - 1}
                    fill="none"
                    style={{ stroke: wheelShine(35) }}
                    strokeWidth={1.5}
                  />
                ) : null}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={OUTER_R + 4}
                  style={{ fill: W.steel.well, stroke: wheelInk(60) }}
                  strokeWidth={2}
                />
                {!flat ? (
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={OUTER_R + 5.5}
                    fill="none"
                    style={{ stroke: wheelShine(18) }}
                    strokeWidth={1}
                  />
                ) : null}
                <RimLights spinning={isSpinning} flat={flat} />
              </>
            ) : null}

            <motion.g
              initial={false}
              animate={{ rotate: rotation }}
              transition={{
                duration: SPIN_DURATION / 1000,
                ease: [0.18, 0.84, 0.31, 1],
              }}
              style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
            >
              <SvgSlot
                slot="wheel-face"
                x={CENTER - OUTER_R}
                y={CENTER - OUTER_R}
                w={OUTER_R * 2}
                h={OUTER_R * 2}
                data={artData}
                fallback={slices.map((s, i) => (
                  <path
                    key={`spoke-${i}`}
                    d={s.fullPath}
                    style={{ fill: s.interiorFill, stroke: wheelShine(2.5) }}
                    strokeWidth={0.5}
                  />
                ))}
              />

              {slices.map((s, i) => (
                <path
                  key={`ring-${i}`}
                  d={s.ringPath}
                  style={{ fill: s.ringFill, stroke: sliceStroke }}
                  strokeWidth={sliceStrokeW}
                />
              ))}

              {showResult && landedSegment != null ? (
                <path
                  d={ringSlicePath(landedSegment, segments)}
                  fill="none"
                  style={{ stroke: wheelShine(100) }}
                  strokeWidth={3}
                  opacity={0.95}
                />
              ) : null}
            </motion.g>

            {/* rim art from a skin: drawn over the segments */}
            <SvgSlot
              slot="wheel-rim"
              x={CENTER - RIM_OUT}
              y={CENTER - RIM_OUT}
              w={RIM_OUT * 2}
              h={RIM_OUT * 2}
              data={artData}
              fallback={null}
            />

            {!hasRim && !flat ? (
              <>
                {/* bevel on the coloured ring: dark inner lip + bright outer lip */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={RING_INNER_R}
                  fill="none"
                  style={{ stroke: wheelInk(50) }}
                  strokeWidth={3}
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={OUTER_R - 1}
                  fill="none"
                  style={{ stroke: wheelShine(22) }}
                  strokeWidth={1.5}
                />
              </>
            ) : null}
            {/* fixed gloss + shade over the face */}
            {!flat ? (
              <circle cx={CENTER} cy={CENTER} r={OUTER_R} fill="url(#wheelGloss)" pointerEvents="none" />
            ) : null}

            {/* hub: extruded base, domed cap, gold pin */}
            <SvgSlot
              slot="wheel-hub"
              x={CENTER - HUB_R}
              y={CENTER - HUB_R}
              w={HUB_R * 2}
              h={HUB_R * 2}
              data={artData}
              fallback={
                <>
                  {!flat ? (
                    <circle cx={CENTER} cy={CENTER + 6} r={HUB_R} style={{ fill: W.steel.hubShadow }} />
                  ) : null}
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={HUB_R}
                    style={{ fill: flat ? W.steel.hubBase[0] : undefined, stroke: wheelShine(22) }}
                    fill={flat ? undefined : 'url(#wheelHubBase)'}
                    strokeWidth={2}
                  />
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={HUB_R - 9}
                    style={flat ? { fill: W.steel.hubDome[1] } : undefined}
                    fill={flat ? undefined : 'url(#wheelHubDome)'}
                  />
                  {!flat ? (
                    <>
                      <ellipse
                        cx={CENTER - 16}
                        cy={CENTER - 26}
                        rx={26}
                        ry={14}
                        style={{ fill: wheelShine(100) }}
                        opacity={0.28}
                        transform={`rotate(-28 ${CENTER - 16} ${CENTER - 26})`}
                      />
                      <circle cx={CENTER} cy={CENTER + 2} r={16} style={{ fill: W.steel.hubShadow }} opacity={0.6} />
                    </>
                  ) : null}
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={14}
                    style={{ fill: flat ? W.brass.base : undefined, stroke: wheelInk(40) }}
                    fill={flat ? undefined : 'url(#wheelCap)'}
                  />
                </>
              }
            />

            {/* pointer: faceted gold marker with a drop shadow */}
            <SvgSlot
              slot="wheel-pointer"
              x={CENTER - 20}
              y={CENTER - RIM_OUT - 14}
              w={40}
              h={RIM_OUT - OUTER_R + 28}
              data={artData}
              fallback={
                <g filter={flat ? undefined : 'url(#wheelPointerShadow)'}>
                  <polygon
                    points={`${CENTER},${CENTER - OUTER_R + 14} ${CENTER - 17},${CENTER - RIM_OUT - 8} ${CENTER + 17},${CENTER - RIM_OUT - 8}`}
                    style={flat ? { fill: W.brass.pointerBack[0] } : undefined}
                    fill={flat ? undefined : 'url(#wheelPointerB)'}
                  />
                  <polygon
                    points={`${CENTER},${CENTER - OUTER_R + 14} ${CENTER - 17},${CENTER - RIM_OUT - 8} ${CENTER},${CENTER - RIM_OUT - 8}`}
                    style={flat ? { fill: W.brass.base } : undefined}
                    fill={flat ? undefined : 'url(#wheelPointerA)'}
                  />
                  <polygon
                    points={`${CENTER},${CENTER - OUTER_R + 14} ${CENTER - 17},${CENTER - RIM_OUT - 8} ${CENTER + 17},${CENTER - RIM_OUT - 8}`}
                    fill="none"
                    style={{ stroke: wheelInk(45) }}
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={CENTER}
                    cy={CENTER - RIM_OUT - 4}
                    r={9}
                    style={{ fill: flat ? W.brass.base : undefined, stroke: wheelInk(45) }}
                    fill={flat ? undefined : 'url(#wheelCap)'}
                  />
                  {!flat ? (
                    <ellipse
                      cx={CENTER - 2.5}
                      cy={CENTER - RIM_OUT - 7}
                      rx={3}
                      ry={2}
                      style={{ fill: wheelShine(100) }}
                      opacity={0.8}
                    />
                  ) : null}
                </g>
              }
            />
          </svg>
        </div>
        <div className="g-deco">
          <GroundShadow className="!bottom-[-2%] !h-[7%] !w-[86%]" />
        </div>
      </div>

      <div className="mt-4 flex w-full max-w-105 flex-wrap items-center justify-center gap-x-1.5 gap-y-2 px-2 frame-sm:mt-6 frame-sm:gap-x-2 frame-sm:gap-y-3">
        {uniqueMults.map((m) => {
          const color = multiplierColor(m, risk);
          const isLanded =
            showResult && lastResult != null && lastResult.multiplier === m;
          return (
            <motion.div
              key={isLanded ? `${m}-landed` : m}
              className={cn('relative', isLanded && 'z-10')}
              initial={false}
              animate={
                isLanded
                  ? { scale: reduceMotion ? 1.12 : [1, 1.4, 1.18], y: reduceMotion ? 0 : [0, -8, -3] }
                  : { scale: 1, y: 0 }
              }
              transition={{ duration: 0.5, ease: 'easeOut' }}
              style={
                isLanded
                  ? {
                      filter: `drop-shadow(0 0 10px color-mix(in oklab, ${color} 85%, transparent)) drop-shadow(0 0 22px color-mix(in oklab, ${color} 55%, transparent))`,
                    }
                  : undefined
              }
            >
              <Tile3D
                as="div"
                lift={3}
                radius={8}
                className={cn(
                  'flex h-7 min-w-14 items-center justify-center gap-1.5 px-2.5 frame-sm:h-8 frame-sm:min-w-16 frame-sm:px-3',
                  isLanded && 'ring-2 ring-(--g-fg)',
                )}
              >
                <span
                  aria-hidden
                  className={cn('shrink-0 rounded-full', isLanded ? 'size-2.5' : 'size-2')}
                  style={{ background: color, boxShadow: '0 1px 0 oklch(0 0 0 / calc(0.5 * var(--g-shadow)))' }}
                />
                <span
                  className={cn(
                    'relative text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums frame-sm:text-(length:--g-text-sm) frame-sm:[line-height:var(--tw-leading,var(--g-lh-sm))]',
                    isLanded ? 'font-extrabold text-(--g-fg)' : 'text-(--g-fg)/90',
                  )}
                >
                  {fmtMult(m)}
                </span>
              </Tile3D>
            </motion.div>
          );
        })}
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.segment}-${lastResult?.multiplier}`}
        tone={lastResult?.kind === 'win' ? 'win' : 'loss'}
        label={lastResult?.kind === 'win' ? 'Cashed out' : 'Busted'}
        value={`${lastResult?.kind === 'win' ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={lastResult ? `@ ${fmtMult(lastResult.multiplier)}` : undefined}
      />
    </>
  );
}
