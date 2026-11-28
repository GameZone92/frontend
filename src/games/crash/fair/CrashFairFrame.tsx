import { GameHeading, GameParagraph, GameTag, cn, type FairFrameProps } from '../../core';
import { CRASH_COLORS } from '../theme';
import { GROWTH_RATE, multiplierAt } from '../utils/crash';
import type { CrashFairResult } from './index';

const W = 520;
const H = 240;
const PAD = { l: 44, r: 20, t: 24, b: 30 };

/** Static picture of a crash round: the multiplier curve up to the crash point. */
export function CrashFairFrame({ snapshot }: FairFrameProps<CrashFairResult>) {
  const { crashPoint, cashedOutAt } = snapshot.result;
  const cashed = cashedOutAt != null;
  const duration = Math.max(0.6, Math.log(Math.max(1.01, crashPoint)) / GROWTH_RATE);
  const yMax = Math.max(1.5, crashPoint * 1.12);
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const x = (t: number) => PAD.l + (t / duration) * innerW;
  const y = (m: number) => PAD.t + innerH - ((m - 1) / (yMax - 1)) * innerH;

  const steps = 60;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * duration;
    return [x(t), y(Math.min(crashPoint, multiplierAt(t)))] as const;
  });
  const d = points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  const area = `${d} L ${x(duration).toFixed(1)} ${y(1).toFixed(1)} L ${x(0).toFixed(1)} ${y(1).toFixed(1)} Z`;

  const cashT = cashed ? Math.log(Math.max(1, cashedOutAt)) / GROWTH_RATE : 0;
  const ticks = [1, (1 + yMax) / 2, yMax];

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-2">
      <div className="flex items-center gap-3">
        <GameHeading
          as="span"
          variant="stage-value"
          className={cn('text-(length:--g-text-5xl) frame-sm:text-(length:--g-text-6xl)', cashed ? 'text-(--g-success)' : 'text-(--g-danger)')}
        >
          {crashPoint.toFixed(2)}x
        </GameHeading>
        <GameTag variant="result" tone={cashed ? 'win' : 'loss'}>
          {cashed ? `Cashed @ ${cashedOutAt.toFixed(2)}x` : snapshot.bet > 0 ? 'Busted' : 'Crashed'}
        </GameTag>
      </div>
      <GameParagraph variant="hint">
        {cashed ? `Cashed out before the crash at ${crashPoint.toFixed(2)}x` : `Crashed at ${crashPoint.toFixed(2)}x`}
      </GameParagraph>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-auto w-full" aria-hidden>
        <defs>
          <linearGradient id="crashFairArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cashed ? 'var(--g-success)' : 'var(--g-danger)'} stopOpacity="0.28" />
            <stop offset="100%" stopColor={cashed ? 'var(--g-success)' : 'var(--g-danger)'} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((m) => (
          <g key={m}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(m)} y2={y(m)} stroke="var(--g-fg)" strokeOpacity="0.08" />
            <text x={PAD.l - 8} y={y(m) + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--g-muted)">
              {m.toFixed(2)}x
            </text>
          </g>
        ))}
        <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--g-fg)" strokeOpacity="0.18" />
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="var(--g-fg)" strokeOpacity="0.18" />

        <path d={area} fill="url(#crashFairArea)" />
        <path d={d} fill="none" stroke={cashed ? CRASH_COLORS.ramp[1] : CRASH_COLORS.curveCrashed} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        {cashed ? (
          <g>
            <line x1={x(cashT)} x2={x(cashT)} y1={y(cashedOutAt)} y2={H - PAD.b} stroke="var(--g-success)" strokeDasharray="4 4" strokeOpacity="0.7" />
            <circle cx={x(cashT)} cy={y(cashedOutAt)} r="6" fill="var(--g-success)" stroke="var(--g-stage)" strokeWidth="2" />
            <text x={Math.min(x(cashT) + 10, W - PAD.r - 70)} y={y(cashedOutAt) - 10} fontSize="11" fontWeight="800" fill="var(--g-success)">
              +{cashedOutAt.toFixed(2)}x
            </text>
          </g>
        ) : null}

        <g>
          <circle cx={x(duration)} cy={y(crashPoint)} r="7" fill={CRASH_COLORS.curveCrashed} stroke="var(--g-stage)" strokeWidth="2" />
          <text x={x(duration) - 10} y={y(crashPoint) - 12} textAnchor="end" fontSize="11" fontWeight="800" fill={CRASH_COLORS.curveCrashed}>
            crash {crashPoint.toFixed(2)}x
          </text>
        </g>
        <text x={W - PAD.r} y={H - 10} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--g-muted)">
          {duration.toFixed(1)}s
        </text>
      </svg>
    </div>
  );
}
