import { formatMultiplier, formatMoney } from '../../core/utils/format';
import type { FairFrameProps } from '../../core/fair';
import type { TarotFairResult } from './index';
import { MAJOR_ARCANA, MINOR_ARCANA } from '../utils/tarot';

function resolveCardMultiplier(
  name: string,
  explicitMultiplier?: number,
  explicitBust?: boolean,
  isMiddle = false,
): { label: string; isBust: boolean } {
  if (explicitBust) return { label: '0x BUST', isBust: true };
  if (explicitMultiplier !== undefined) {
    if (explicitMultiplier === 0) return { label: '0x BUST', isBust: true };
    return { label: `${explicitMultiplier.toFixed(2)}x`, isBust: false };
  }

  // Fallback lookup by card name for historical rounds
  const lower = name.toLowerCase().trim();
  if (isMiddle) {
    const major = MAJOR_ARCANA.find((c) => c.name.toLowerCase() === lower);
    if (major) return { label: `${major.multipliers.easy.toFixed(2)}x`, isBust: false };
  } else {
    const minor = MINOR_ARCANA.find((c) => c.name.toLowerCase() === lower);
    if (minor) {
      if (minor.isBust) return { label: '0x BUST', isBust: true };
      return { label: `${minor.multipliers.easy.toFixed(2)}x`, isBust: false };
    }
    const major = MAJOR_ARCANA.find((c) => c.name.toLowerCase() === lower);
    if (major) return { label: `${major.multipliers.easy.toFixed(2)}x`, isBust: false };
  }

  return { label: '—', isBust: false };
}

export function TarotFairFrame({ snapshot }: FairFrameProps<TarotFairResult>) {
  const result = snapshot.result;
  const won = snapshot.outcome === 'win';

  const left = resolveCardMultiplier(result.leftCard, result.leftMultiplier, result.leftIsBust, false);
  const middle = resolveCardMultiplier(result.middleCard, result.middleMultiplier, false, true);
  const right = resolveCardMultiplier(result.rightCard, result.rightMultiplier, result.rightIsBust, false);

  return (
    <div className="flex flex-col gap-4 text-xs p-3">
      <div className="text-center">
        <span className={`text-xl font-bold font-mono ${won ? 'text-amber-400' : 'text-red-400'}`}>
          {won ? `WON ${formatMultiplier(result.finalMultiplier)}` : '0.00x · BUST'}
        </span>
        <span className="block text-white/50 text-[11px] mt-0.5">
          {won ? `Payout: $${formatMoney(snapshot.payout)}` : 'Round ended in a bust'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 p-3 bg-black/40 rounded-xl border border-white/5 text-center">
        <div className="flex flex-col items-center justify-between">
          <span className="text-white/40 block text-[10px]">Left Card</span>
          <span className="font-semibold text-white/90 text-xs my-1">{result.leftCard}</span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
              left.isBust
                ? 'bg-red-500/20 text-red-400 border-red-500/40'
                : 'bg-white/10 text-cyan-300 border-white/15'
            }`}
          >
            {left.label}
          </span>
        </div>

        <div className="flex flex-col items-center justify-between">
          <span className="text-amber-400/80 block text-[10px]">Middle (Base)</span>
          <span className="font-semibold text-amber-300 text-xs my-1">{result.middleCard}</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
            {middle.label}
          </span>
        </div>

        <div className="flex flex-col items-center justify-between">
          <span className="text-white/40 block text-[10px]">Right Card</span>
          <span className="font-semibold text-white/90 text-xs my-1">{result.rightCard}</span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
              right.isBust
                ? 'bg-red-500/20 text-red-400 border-red-500/40'
                : 'bg-white/10 text-cyan-300 border-white/15'
            }`}
          >
            {right.label}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
        <span className="text-white/70">Final Multiplier:</span>
        <span className="font-mono font-bold text-amber-400 text-sm">
          {formatMultiplier(result.finalMultiplier)}
        </span>
      </div>
    </div>
  );
}
