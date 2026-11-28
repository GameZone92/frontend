import { useId } from 'react';
import { cn } from '../../core';
import { DARTS_COLORS } from '../theme';
import type { DartsRisk } from '../types';
import { C, FACE_R, VIEW, ringColor } from '../utils/board';
import { DARTS_BOARDS } from '../utils/darts';

/** Target board (see `DARTS_BOARDS`): every payout zone covers its true chance of being hit. */
const FRAME_R = 215;
const FRAME_IN_R = 194;
/** Dark rim just inside the frame. */
const RIM_W = 7;
/** Band segments get a hairline of their own colour so no seam shows between neighbours. */
const SEAM_W = 0.75;
const D = DARTS_COLORS;

/** Board point at `turn` (clockwise from 12 o'clock) and radius `r`, in SVG units. */
function polar(turn: number, r: number) {
  const a = turn * Math.PI * 2;
  return `${C + r * Math.sin(a)} ${C - r * Math.cos(a)}`;
}

/** Pie slice from the centre; the circles drawn over it leave only its outer arc. */
function wedge(start: number, end: number, r: number) {
  const large = end - start > 0.5 ? 1 : 0;
  return `M ${C} ${C} L ${polar(start, r)} A ${r} ${r} 0 ${large} 1 ${polar(end, r)} Z`;
}

export function Dartboard({ risk, className }: { risk: DartsRisk; className?: string }) {
  const { circles, band } = DARTS_BOARDS[risk];
  // Gradient ids must be unique per board (the stage and a fairness dialog can both show one).
  const id = useId().replace(/:/g, '');
  const bullColor = ringColor(risk, 0);

  return (
    <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className={cn('g-darts-board-svg', className)} data-risk={risk} aria-hidden>
      <defs>
        {/* Lit from the top left */}
        <radialGradient id={`${id}-bull`} cx="0.36" cy="0.32" r="0.8">
          <stop offset="0" style={{ stopColor: `color-mix(in oklab, ${bullColor} 55%, white)` }} />
          <stop offset="0.6" style={{ stopColor: bullColor }} />
        </radialGradient>
      </defs>

      <circle cx={C} cy={C} r={FRAME_IN_R} style={{ fill: D.gap }} />
      <circle
        cx={C}
        cy={C}
        r={(FRAME_R + FRAME_IN_R) / 2}
        fill="none"
        style={{ stroke: D.frame }}
        strokeWidth={FRAME_R - FRAME_IN_R}
      />
      <circle cx={C} cy={C} r={FRAME_IN_R - RIM_W / 2} fill="none" style={{ stroke: D.rim }} strokeWidth={RIM_W} />

      {band?.segments.map((s, i) => {
        const color = ringColor(risk, s.ring);
        const r = band.outer * FACE_R;
        return s.end - s.start >= 1 ? (
          <circle key={`seg-${i}`} cx={C} cy={C} r={r} style={{ fill: color }} />
        ) : (
          <path
            key={`seg-${i}`}
            d={wedge(s.start, s.end, r)}
            style={{ fill: color, stroke: color }}
            strokeWidth={SEAM_W}
            strokeLinejoin="round"
          />
        );
      })}

      {/* Outermost circle first, so each smaller one sits on top of the last */}
      {circles
        .map((c) => (
          <circle
            key={`ring-${c.ring}`}
            cx={C}
            cy={C}
            r={c.outer * FACE_R}
            style={{ fill: c.ring === 0 ? `url(#${id}-bull)` : ringColor(risk, c.ring) }}
          />
        ))
        .reverse()}
    </svg>
  );
}

const MARKER_TICKS = [0, 90, 180, 270];

/** The flat crosshair marker shown where the dart hit, centred in its box. */
function MarkerShape({ centerFill }: { centerFill?: string }) {
  return (
    <>
      <circle r={9} fill="none" strokeWidth={4.5} />
      <circle r={centerFill ? 5 : 3} stroke="none" style={centerFill ? { fill: centerFill } : undefined} />
      {MARKER_TICKS.map((a) => (
        <line key={a} x1={12.5} x2={18} transform={`rotate(${a})`} strokeWidth={4.5} strokeLinecap="round" />
      ))}
    </>
  );
}

/** `hitColor` fills the centre with the colour of the ring the dart hit. */
export function DartMarker({ className, hitColor }: { className?: string; hitColor?: string }) {
  return (
    <svg viewBox="-21 -21 42 42" className={className} overflow="visible" aria-hidden>
      <g transform="translate(1.5 2.5)" style={{ fill: D.markerShadow, stroke: D.markerShadow }}>
        <MarkerShape />
      </g>
      <g style={{ fill: D.marker, stroke: D.marker }}>
        <MarkerShape centerFill={hitColor} />
      </g>
    </svg>
  );
}

/** Flat side-on dart, tip at the top centre of its 20 x 60 box, flights below. */
export function DartSide({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 60" className={className} overflow="visible" aria-hidden>
      <g style={{ fill: D.marker }}>
        <polygon points="10,0 8.4,9 11.6,9" />
        <rect x={6.6} y={8.5} width={6.8} height={17} rx={3.2} />
        <rect x={8.9} y={25} width={2.2} height={18} rx={1} />
        <polygon points="10,37 1.5,56 10,51.5 18.5,56" />
      </g>
      {/* Grip rings and the inner flight, a shade darker */}
      <g style={{ fill: D.markerShadow }}>
        {[13, 17, 21].map((y) => (
          <rect key={y} x={6.6} y={y} width={6.8} height={1.4} />
        ))}
        <polygon points="10,41 7.6,52.6 10,51.5 12.4,52.6" />
      </g>
    </svg>
  );
}
