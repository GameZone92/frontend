import { useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import {
  formatMoney,
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import type { StellarRushFairResult } from './index';
import { DIFFICULTY_CONFIGS } from '../utils/stellarRush';
import '../skin.css';

export function StellarRushFairFrame({
  snapshot,
}: FairFrameProps<StellarRushFairResult>) {
  const [showDetails, setShowDetails] = useState(false);

  const res = snapshot.result || ({} as Partial<StellarRushFairResult>);
  const difficulty = res.difficulty || 'medium';
  const stepsCompleted = res.stepsCompleted ?? 0;
  const crashStep = res.crashStep ?? null;
  const stepFloats = res.stepFloats ?? [];
  const won = snapshot.outcome === 'win';

  const config = DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.medium;
  const themeColor = config.color;

  const bet = Number(snapshot.bet ?? 10);
  const payout = won ? Number(snapshot.payout ?? 0) : 0;
  const net = payout - bet;
  const finalMultiplier = won ? Number(snapshot.multiplier ?? 1) : 0;

  return (
    <div className="flex w-full max-w-[500px] flex-col items-center text-white">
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
            <span>METEOR STRIKE · BUST</span>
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
        <div className="mt-0.5 text-xs text-white/50">
          {won
            ? `Profit: +$${formatMoney(net)}`
            : `Loss: -$${formatMoney(bet)}`}
        </div>
      </div>

      {/* Orbit Journey Track */}
      <div className="my-4 w-full rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 backdrop-blur-md overflow-hidden">
        <div className="px-4 pt-3.5 pb-1 flex items-center justify-between text-xs text-white/60">
          <span className="flex items-center gap-1.5 font-medium">
            <Rocket className="size-3.5 text-cyan-400" />
            <span>
              Route: <strong style={{ color: themeColor }}>{config.name}</strong>
            </span>
          </span>
          <span>
            Reached: <strong>Planet {stepsCompleted}</strong>
          </span>
        </div>

        {/* Visual Dots */}
        <div className="g-stellar-dots-scroll flex items-center gap-2 overflow-x-auto px-4 py-2.5 w-full">
          {stepFloats.map((evalItem) => {
            const isReached = evalItem.step <= stepsCompleted;
            const isCrashed = evalItem.step === crashStep;

            return (
              <div
                key={evalItem.step}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                {/* exact multiplier, as the planet shows it in the game; long values widen the dot into a pill */}
                <div
                  className={`flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full font-bold tabular-nums transition-all px-1 ${
                    evalItem.multiplier >= 100
                      ? 'text-[9.5px] tracking-tighter'
                      : 'text-[10.5px] tracking-tight'
                  } ${
                    isCrashed
                      ? 'border border-rose-500 bg-rose-500/30 text-rose-300 ring-2 ring-rose-500/50'
                      : isReached
                        ? 'border border-emerald-500 bg-emerald-500/30 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                        : 'border border-white/10 bg-white/5 text-white/40'
                  }`}
                >
                  {isCrashed ? (
                    <span className="text-sm">💥</span>
                  ) : (
                    formatMultiplier(evalItem.multiplier)
                  )}
                </div>
                <span className="text-[10px] font-medium text-white/50">
                  P{evalItem.step}
                </span>
              </div>
            );
          })}
          <div className="w-1 shrink-0" aria-hidden="true" />
        </div>
      </div>

      {/* Cryptographic Details Toggle */}
      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
      >
        <Cpu className="size-3.5" />
        <span>{showDetails ? 'Hide' : 'View'} Verification Seed Rolls</span>
        {showDetails ? (
          <ChevronUp className="size-3.5" />
        ) : (
          <ChevronDown className="size-3.5" />
        )}
      </button>

      {showDetails && (
        <div className="mt-3 max-h-48 w-full overflow-y-auto rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 p-2 text-[11px] font-mono">
          <div className="grid grid-cols-4 gap-2 border-b border-(--g-border) pb-1 text-white/50">
            <span>Planet</span>
            <span>Multiplier</span>
            <span>RNG Roll</span>
            <span>Status</span>
          </div>
          {stepFloats.map((s) => (
            <div
              key={s.step}
              className={`grid grid-cols-4 gap-2 py-1 ${
                s.isCrashStep
                  ? 'text-rose-400 font-bold bg-rose-500/10'
                  : s.step <= stepsCompleted
                    ? 'text-emerald-400'
                    : 'text-white/30'
              }`}
            >
              <span>Planet {s.step}</span>
              <span>{s.multiplier.toFixed(2)}x</span>
              <span>{s.roll.toFixed(4)}</span>
              <span>{s.roll.toFixed(4)}</span>
              <span>
                {s.isCrashStep
                  ? 'HIT 💥'
                  : s.step <= stepsCompleted
                    ? 'SAFE ✓'
                    : 'UNREACHED'}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-white/40">
        <ShieldCheck className="size-3.5 text-emerald-400" />
        <span>100% Cryptographically Verifiable (HMAC-SHA256)</span>
      </div>
    </div>
  );
}

