import {
  formatMultiplier,
  type FairFrameProps,
} from '../../core';
import type { DiamondsFairResult } from './index';
import { DiamondsGemGraphic } from '../components/DiamondsGemGraphic';
import { COLOR_CONFIG } from '../utils/diamonds';

export function DiamondsFairFrame({ snapshot }: FairFrameProps<DiamondsFairResult>) {
  const { diamonds, combinationName, multiplier } = snapshot.result;
  const isWin = snapshot.outcome === 'win';
  const isPartial = multiplier > 0 && multiplier < 2.0;

  return (
    <div className="flex w-full max-w-[500px] flex-col items-center p-2 sm:p-4 text-center select-none">
      {/* 1. Sleek, Balanced Outcome Banner (Fix Point 1: Clean, Single-line, No awkward wrapping) */}
      <div className="flex flex-col items-center justify-center">
        <div
          className={`inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-2xl border backdrop-blur-md transition-all ${
            isWin
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.18)]'
              : isPartial
                ? 'bg-sky-500/10 border-sky-500/30 text-sky-400 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.15)]'
          }`}
        >
          <span className="text-lg sm:text-xl font-black uppercase tracking-tight whitespace-nowrap">
            {multiplier > 0 ? combinationName : 'No Match'}
          </span>
          <span className="text-white/30 text-base font-light select-none">•</span>
          <span className="font-mono text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">
            {formatMultiplier(multiplier)}
          </span>
        </div>

        <p className="mt-2 text-xs text-white/55 font-medium tracking-wide">
          {multiplier >= 2.0
            ? `Winning Hand · Cleared ${combinationName} with ${formatMultiplier(multiplier)} payout`
            : isPartial
              ? `Returned partial stake (${formatMultiplier(multiplier)})`
              : 'Zero matching combinations'}
        </p>
      </div>

      {/* 2. Drawn 5 Diamonds Pedestals */}
      <div className="mt-5 grid w-full grid-cols-5 gap-2 sm:gap-2.5">
        {diamonds.map((color, index) => {
          const cfg = COLOR_CONFIG[color];
          return (
            <div
              key={index}
              className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0d131a]/85 p-2 sm:p-2.5 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <DiamondsGemGraphic color={color} size={44} />
              <span
                className="mt-1.5 text-[11px] font-bold tracking-tight"
                style={{ color: cfg.hex }}
              >
                {cfg.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
