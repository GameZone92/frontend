import { GameHeading, GameParagraph, Tile3D, cn, type FairFrameProps } from '../../core';
import { WHEEL_COLORS, wheelInk, wheelShine } from '../theme';
import { multiplierColor, sliceColor } from '../utils/wheel';
import type { WheelFairResult } from './index';

const VIEW = 440;
const CENTER = VIEW / 2;
const OUTER_R = 184;
const RING_INNER_R = 168;
const HUB_R = 72;
const RIM_OUT = 210;
const W = WHEEL_COLORS;

const fmtMult = (m: number) => `${m.toFixed(2)}x`;

function polar(r: number, a: number) {
  return [CENTER + r * Math.cos(a), CENTER + r * Math.sin(a)] as const;
}

function fullSlicePath(i: number, segments: number): string {
  const segAngle = (Math.PI * 2) / segments;
  const [x1, y1] = polar(OUTER_R, i * segAngle - Math.PI / 2);
  const [x2, y2] = polar(OUTER_R, (i + 1) * segAngle - Math.PI / 2);
  return `M ${CENTER} ${CENTER} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${OUTER_R} ${OUTER_R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function ringSlicePath(i: number, segments: number): string {
  const segAngle = (Math.PI * 2) / segments;
  const start = i * segAngle - Math.PI / 2;
  const end = (i + 1) * segAngle - Math.PI / 2;
  const [ox1, oy1] = polar(OUTER_R, start);
  const [ox2, oy2] = polar(OUTER_R, end);
  const [ix1, iy1] = polar(RING_INNER_R, start);
  const [ix2, iy2] = polar(RING_INNER_R, end);
  return `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${OUTER_R} ${OUTER_R} 0 0 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${ix2.toFixed(2)} ${iy2.toFixed(2)} A ${RING_INNER_R} ${RING_INNER_R} 0 0 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
}

/** Static picture of a wheel round: the flat wheel stopped on the landed slice, plus the legend. */
export function WheelFairFrame({ snapshot }: FairFrameProps<WheelFairResult>) {
  const { segments, risk, segment, multipliers } = snapshot.result;
  const landedMult = multipliers[segment] ?? 0;
  const won = landedMult >= 1;
  // Turn the wheel so the landed slice sits under the pointer (12 o'clock).
  const rotation = (segments - segment - 0.5) * (360 / segments);
  const uniqueMults = Array.from(new Set(multipliers)).sort((a, b) => a - b);

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <GameHeading
        as="span"
        variant="result"
        className={cn('tabular-nums', won ? 'text-(--g-success)' : 'text-(--g-danger)')}
      >
        {fmtMult(landedMult)}
      </GameHeading>
      <GameParagraph variant="hint">
        Slice {segment + 1} of {segments} · {risk} risk
      </GameParagraph>

      <svg viewBox={`0 -26 ${VIEW} ${VIEW + 30}`} className="mx-auto h-auto w-full max-w-[280px]" aria-hidden>
        <circle cx={CENTER} cy={CENTER} r={RIM_OUT} style={{ fill: W.steel.rim[1] }} />
        <circle cx={CENTER} cy={CENTER} r={OUTER_R + 4} style={{ fill: W.steel.well, stroke: wheelInk(60) }} strokeWidth={2} />

        <g transform={`rotate(${rotation.toFixed(3)} ${CENTER} ${CENTER})`}>
          {multipliers.map((_, i) => (
            <path
              key={`spoke-${i}`}
              d={fullSlicePath(i, segments)}
              style={{ fill: W.interior[i % 2 === 0 ? 0 : 1], stroke: wheelShine(2.5) }}
              strokeWidth={0.5}
            />
          ))}
          {multipliers.map((m, i) => (
            <path
              key={`ring-${i}`}
              d={ringSlicePath(i, segments)}
              style={{ fill: sliceColor(m, i, risk), stroke: wheelInk(38) }}
              strokeWidth={0.8}
            />
          ))}
          <path d={ringSlicePath(segment, segments)} fill="none" style={{ stroke: wheelShine(100) }} strokeWidth={3} opacity={0.95} />
        </g>

        <circle cx={CENTER} cy={CENTER} r={HUB_R} style={{ fill: W.steel.hubBase[0], stroke: wheelShine(22) }} strokeWidth={2} />
        <circle cx={CENTER} cy={CENTER} r={HUB_R - 9} style={{ fill: W.steel.hubDome[1] }} />
        <circle cx={CENTER} cy={CENTER} r={14} style={{ fill: W.brass.base, stroke: wheelInk(40) }} />

        <polygon
          points={`${CENTER},${CENTER - OUTER_R + 14} ${CENTER - 17},${CENTER - RIM_OUT - 8} ${CENTER + 17},${CENTER - RIM_OUT - 8}`}
          style={{ fill: W.brass.base, stroke: wheelInk(45) }}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <circle cx={CENTER} cy={CENTER - RIM_OUT - 4} r={9} style={{ fill: W.brass.base, stroke: wheelInk(45) }} />
      </svg>

      <div className="flex w-full flex-wrap items-center justify-center gap-1.5">
        {uniqueMults.map((m) => {
          const isLanded = m === landedMult;
          return (
            <Tile3D
              as="div"
              key={m}
              lift={3}
              radius={8}
              state={isLanded ? 'sunk' : 'idle'}
              className={cn('flex h-7 min-w-14 items-center justify-center gap-1.5 px-2.5', isLanded && 'ring-2 ring-(--g-fg)/50')}
            >
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: multiplierColor(m, risk) }} />
              <span className="relative text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-fg)/90">
                {fmtMult(m)}
              </span>
            </Tile3D>
          );
        })}
      </div>
    </div>
  );
}
