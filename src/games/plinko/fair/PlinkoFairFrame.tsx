import { GameHeading, GameParagraph, cn, type FairFrameProps } from '../../core';
import {
  HOLE_SQUASH,
  SLOT_HEIGHT,
  ballRadius,
  boardCenterX,
  boardHeight,
  boardWidth,
  buildPegs,
  pegRadius,
  pegSpacingX,
  holeRadius,
  holeY,
  slotCenterX,
  slotsY,
} from '../utils/physics';
import { multipliersFor, riskLabel, slotTone } from '../utils/plinko';
import type { PlinkoFairResult } from './index';

const SLOT_FILL: Record<ReturnType<typeof slotTone>, string> = {
  low: 'color-mix(in oklab, var(--g-success) 45%, var(--g-surface-3))',
  mid: 'var(--g-success)',
  high: 'var(--g-gold)',
  mega: 'var(--g-danger)',
};
const SLOT_TEXT: Record<ReturnType<typeof slotTone>, string> = {
  low: 'var(--g-fg)',
  mid: 'var(--g-success-fg)',
  high: 'var(--g-gold-fg)',
  mega: 'var(--g-fg)',
};

/** Static picture of a plinko round: the peg board with the ball resting in its bucket. */
export function PlinkoFairFrame({ snapshot }: FairFrameProps<PlinkoFairResult>) {
  const { rows, risk, slotIndex } = snapshot.result;
  const W = boardWidth(rows);
  const H = boardHeight(rows);
  const pegs = buildPegs(rows);
  const multipliers = multipliersFor(risk, rows);
  const sx = pegSpacingX(rows);
  const slotW = sx - 4;
  const y = slotsY(rows);
  const br = ballRadius(rows);
  const pr = pegRadius(rows);
  const landed = multipliers[slotIndex] ?? 0;
  const won = landed >= 1;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-2">
      <GameHeading as="span" variant="result" className={cn('tabular-nums', won ? 'text-(--g-success)' : 'text-(--g-danger)')}>
        {landed.toFixed(2)}x
      </GameHeading>
      <GameParagraph variant="hint">
        {riskLabel(risk)} risk · {rows} rows · bucket {slotIndex + 1} of {rows + 1}
      </GameParagraph>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-auto w-full" aria-hidden>
        <rect x="0" y="0" width={W} height={H} rx="12" fill="var(--g-input)" stroke="var(--g-border)" />
        <ellipse
          cx={boardCenterX(rows)}
          cy={holeY(rows)}
          rx={holeRadius(rows)}
          ry={holeRadius(rows) * HOLE_SQUASH}
          fill="var(--g-fg)"
          fillOpacity="0.45"
        />
        {pegs.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={pr} fill="var(--g-fg)" fillOpacity="0.85" />
        ))}
        {multipliers.map((m, i) => {
          const tone = slotTone(m);
          const cx = slotCenterX(rows, i);
          const active = i === slotIndex;
          return (
            <g key={i}>
              <rect
                x={cx - slotW / 2}
                y={y}
                width={slotW}
                height={SLOT_HEIGHT}
                rx="6"
                fill={SLOT_FILL[tone]}
                stroke={active ? 'var(--g-fg)' : 'transparent'}
                strokeWidth={active ? 2.5 : 0}
                opacity={active ? 1 : 0.8}
              />
              <text
                x={cx}
                y={y + SLOT_HEIGHT / 2 + 4}
                textAnchor="middle"
                fontSize={rows > 12 ? 9 : 11}
                fontWeight="800"
                fill={SLOT_TEXT[tone]}
              >
                {m}x
              </text>
            </g>
          );
        })}
        <circle
          cx={slotCenterX(rows, slotIndex)}
          cy={y - br - 2}
          r={br}
          fill="var(--g-gold)"
          stroke="var(--g-stage)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
