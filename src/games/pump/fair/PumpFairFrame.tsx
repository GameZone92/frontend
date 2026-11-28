import { useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
} from 'lucide-react';
import {
  cn,
  formatMoney,
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import type { PumpFairResult } from './index';
import { DIFFICULTY_CONFIGS, getLadder } from '../utils/pump';

export function PumpFairFrame({ snapshot }: FairFrameProps<PumpFairResult>) {
  const [showDetails, setShowDetails] = useState(false);

  const res = snapshot.result || ({} as Partial<PumpFairResult>);
  const difficulty = res.difficulty || 'hard';
  const pumpsCompleted = res.pumpsCompleted ?? 0;
  const burstStep = res.burstStep ?? null;
  const stepFloats = res.stepFloats ?? [];
  const won = snapshot.outcome === 'win';

  const config = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.hard;
  const themeColor = config.color;
  const ladder = getLadder(difficulty);
  const maxSteps = ladder.length;

  const bet = Number(snapshot.bet ?? 10);
  const payout = won ? Number(snapshot.payout ?? 0) : 0;
  const net = payout - bet;
  const finalMultiplier = won ? Number(snapshot.multiplier ?? 1) : 0;

  const stats = [
    { label: 'Difficulty', value: difficulty, className: 'font-semibold capitalize text-white/90' },
    { label: 'Multiplier', value: won ? formatMultiplier(finalMultiplier) : '0.00x', className: 'font-mono font-bold text-white/90' },
    { label: 'Pumps', value: `${pumpsCompleted} / ${maxSteps}`, className: 'font-mono font-bold text-white/90' },
    { label: 'Payout', value: `$${formatMoney(payout)}`, className: 'font-mono font-bold text-emerald-400' },
    {
      label: 'Net',
      value: net > 0 ? `+$${formatMoney(net)}` : `−$${formatMoney(Math.abs(net))}`,
      className: cn('font-mono font-bold', net > 0 ? 'text-emerald-400' : 'text-rose-400'),
    },
  ];

  // Scale balloon size based on step reached
  const effectiveStep = won ? pumpsCompleted : (burstStep ?? 1);
  const progress = Math.min(1, effectiveStep / Math.max(1, maxSteps));
  const balloonRadius = 38 + Math.pow(progress, 0.72) * 48;

  // SVG dimensions
  const SVG_WIDTH = 340;
  const SVG_HEIGHT = 190;
  const CENTER_X = 170;
  const NOZZLE_Y = 160;
  const BALLOON_Y = NOZZLE_Y - balloonRadius - 14;

  return (
    // `@container`: the stats strip and the step list switch layout on the frame's own width.
    <div className="@container flex w-full max-w-[500px] flex-col items-center text-white">
      {/* Top Result Banner */}
      <div className="mb-2.5 flex items-center gap-2">
        {won ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
            <Award className="size-3.5" />
            <span>CASHED OUT SAFELY</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.25)]">
            <Flame className="size-3.5" />
            <span>BALLOON BURST</span>
          </div>
        )}
      </div>

      <div className="text-center">
        <span
          className={`font-mono text-3xl font-black tracking-tight ${
            won ? 'text-emerald-400' : 'text-rose-500'
          }`}
        >
          {won ? formatMultiplier(finalMultiplier) : '0.00x'}
        </span>
        <p className="mt-0.5 text-xs text-white/60">
          {won
            ? `Secured profit at pump #${pumpsCompleted} of ${maxSteps}`
            : `Overinflated and popped at pump step #${burstStep ?? pumpsCompleted + 1}`}
        </p>
      </div>

      {/* Visual Balloon Stage Canvas */}
      <div className="relative my-3 flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#18191f] via-[#121317] to-[#0c0d10] shadow-inner">
        {/* Ambient Glow */}
        <div
          className={`pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 size-48 rounded-full blur-[60px] opacity-25 ${
            won ? 'bg-emerald-500' : 'bg-rose-600'
          }`}
        />

        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-full w-full select-none overflow-visible"
        >
          <defs>
            <radialGradient id={`frameGloss-${difficulty}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="25%" stopColor={themeColor} stopOpacity="0.95" />
              <stop offset="70%" stopColor={themeColor} stopOpacity="0.75" />
              <stop offset="100%" stopColor="#0a0510" stopOpacity="0.95" />
            </radialGradient>
            <filter id="frameSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Submarine Periscope Pipe Base */}
          <g transform={`translate(${CENTER_X}, ${NOZZLE_Y})`}>
            {/* Base platform */}
            <rect x="-42" y="14" width="84" height="18" rx="6" fill="#1e2029" stroke="#2e3240" strokeWidth="1.5" />
            {/* Pipe nozzle */}
            <rect x="-11" y="0" width="22" height="15" fill="#2d313e" stroke="#3b4052" strokeWidth="1" />
            {/* Metal collar ring */}
            <ellipse cx="0" cy="0" rx="14" ry="4" fill="#3e4456" stroke="#525a72" strokeWidth="1" />
          </g>

          {won ? (
            /* INFLATED BALLOON */
            <g transform={`translate(${CENTER_X}, ${BALLOON_Y})`}>
              {/* Outer soft ambient glow */}
              <circle
                cx="0"
                cy="0"
                r={balloonRadius + 4}
                fill={themeColor}
                opacity="0.25"
                filter="url(#frameSoftGlow)"
              />
              {/* Main Balloon Sphere */}
              <circle
                cx="0"
                cy="0"
                r={balloonRadius}
                fill={`url(#frameGloss-${difficulty})`}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1.5"
              />
              {/* Specular Highlight Arc */}
              <ellipse
                cx={-balloonRadius * 0.35}
                cy={-balloonRadius * 0.35}
                rx={balloonRadius * 0.28}
                ry={balloonRadius * 0.16}
                fill="#ffffff"
                opacity="0.65"
                transform={`rotate(-25 ${-balloonRadius * 0.35} ${-balloonRadius * 0.35})`}
              />
              {/* Balloon Neck Knot */}
              <polygon
                points={`-5,${balloonRadius} 5,${balloonRadius} 0,${balloonRadius + 7}`}
                fill={themeColor}
                opacity="0.9"
              />
              {/* Multiplier pill floating on the balloon */}
              <rect
                x="-32"
                y="-11"
                width="64"
                height="22"
                rx="11"
                fill="rgba(0,0,0,0.65)"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill="#34d399"
                fontSize="11"
                fontWeight="900"
                className="font-mono"
              >
                {finalMultiplier.toFixed(2)}x
              </text>
            </g>
          ) : (
            /* POPPED BURST SHARDS & SHOCKWAVE */
            <g transform={`translate(${CENTER_X}, ${NOZZLE_Y - 45})`}>
              {/* Outer Shockwave Circle */}
              <circle
                cx="0"
                cy="0"
                r="55"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2"
                strokeDasharray="5 7"
                opacity="0.5"
              />
              <circle cx="0" cy="0" r="32" fill="rgba(244,63,94,0.18)" filter="url(#frameSoftGlow)" />

              {/* Radial Burst Fragments */}
              {Array.from({ length: 14 }, (_, i) => {
                const angle = (i / 14) * Math.PI * 2;
                const dist = 36 + (i % 3) * 12;
                const x = Math.cos(angle) * dist;
                const y = Math.sin(angle) * dist;
                return (
                  <polygon
                    key={i}
                    points={`${x},${y} ${x + 5},${y - 3} ${x + 2},${y + 6}`}
                    fill="#f43f5e"
                    opacity="0.9"
                  />
                );
              })}

              {/* Center Popped Pill */}
              <rect
                x="-34"
                y="-11"
                width="68"
                height="22"
                rx="11"
                fill="rgba(15, 23, 42, 0.85)"
                stroke="#f43f5e"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill="#f43f5e"
                fontSize="10"
                fontWeight="900"
                className="font-mono tracking-wider"
              >
                POPPED!
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Stats: five columns (Difficulty | Multiplier | Pumps | Payout | Net), or
          label | value rows when the frame is under 28rem */}
      <div className="grid w-full grid-cols-5 divide-x divide-white/5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-center @max-md:grid-cols-1 @max-md:divide-x-0 @max-md:divide-y @max-md:px-3 @max-md:py-1 @max-md:text-left">
        {stats.map((s) => (
          <div
            key={s.label}
            className="min-w-0 px-1 @max-md:flex @max-md:items-center @max-md:justify-between @max-md:gap-3 @max-md:px-0 @max-md:py-2"
          >
            <span className="text-[10px] font-bold tracking-wider text-white/40 uppercase">{s.label}</span>
            <p className={cn('mt-0.5 text-xs whitespace-nowrap @max-md:mt-0', s.className)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Deterministic Step Evaluation Collapsible */}
      {stepFloats.length > 0 && (
        <div className="mt-3.5 w-full rounded-xl border border-white/10 bg-[#16171b]/95 p-3 text-left">
          <button
            type="button"
            onClick={() => setShowDetails((p) => !p)}
            className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-white/70 hover:text-white"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <Cpu className="size-3.5 text-primary" />
              <span>Step-by-Step Provably Fair Rolls</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 font-mono text-2xs whitespace-nowrap text-white/40">
              {stepFloats.length} Steps
              {showDetails ? <ChevronUp className="size-3.5 ml-1" /> : <ChevronDown className="size-3.5 ml-1" />}
            </span>
          </button>

          {showDetails && (
            <div className="mt-2.5 max-h-48 space-y-1 overflow-y-auto pr-1">
              {stepFloats.map((st) => {
                const isBurst = st.isBurstStep || (burstStep !== null && st.step === burstStep);
                const isUnreached = st.isUnreached || (burstStep !== null && st.step > burstStep);

                return (
                  // one line on a wide frame; on a narrow one a 2x2 grid:
                  // step | result, then roll | survival chance
                  <div
                    key={st.step}
                    className={cn(
                      'flex items-center justify-between gap-x-3 rounded px-2.5 py-1 text-2xs font-mono whitespace-nowrap',
                      '@max-md:grid @max-md:grid-cols-[1fr_auto] @max-md:gap-y-0.5 @max-md:py-1.5',
                      isBurst
                        ? 'border border-rose-500/30 bg-rose-500/15 text-rose-300 font-bold'
                        : isUnreached
                        ? 'bg-white/[0.02] text-white/30 opacity-60'
                        : 'bg-white/[0.04] text-white/80',
                    )}
                  >
                    <span className="order-1 font-semibold text-white/90">Step #{st.step} ({st.multiplier?.toFixed(2) ?? ladder[st.step - 1]?.toFixed(2)}x)</span>
                    <span className="order-2 text-white/50 @max-md:order-3">Roll: {st.roll.toFixed(4)}</span>
                    <span className="order-3 text-white/40 @max-md:order-4 @max-md:text-right">&lt; {st.survivalChance}%</span>
                    <span className="order-4 @max-md:order-2 @max-md:text-right">
                      {isBurst ? (
                        <span className="text-rose-400 font-bold">💥 Burst</span>
                      ) : isUnreached ? (
                        <span className="text-white/30">— Unreached</span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">✓ Survived</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
