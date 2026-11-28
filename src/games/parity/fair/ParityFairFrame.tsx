import { useMemo } from 'react';
import { cn, formatMoney, type FairFrameProps } from '../../core';
import { ParityBetBadge, getParityBetLabel } from '../components/ParityBetBadge';
import type { ParityBetType, ParityNumber } from '../types';
import { getMultiplierForBet } from '../utils/parity';
import type { ParityFairResult } from './index';

export function ParityFairFrame({ snapshot }: FairFrameProps<ParityFairResult>) {
  const { winningNumber, winningColors, periodId, bets } = snapshot.result;

  const isZero = winningNumber === 0;
  const isFive = winningNumber === 5;
  const isPureRed = winningColors.length === 1 && winningColors[0] === 'red';

  let ballBg = 'bg-emerald-500';
  let ballShadow = 'shadow-[0_0_24px_rgba(16,185,129,0.35)]';

  if (isZero) {
    ballBg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)]';
    ballShadow = 'shadow-[0_0_24px_rgba(139,92,246,0.4)]';
  } else if (isFive) {
    ballBg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)]';
    ballShadow = 'shadow-[0_0_24px_rgba(139,92,246,0.4)]';
  } else if (isPureRed) {
    ballBg = 'bg-rose-500';
    ballShadow = 'shadow-[0_0_24px_rgba(239,68,68,0.35)]';
  }

  // Parse bets placed by the player
  const placedBets = useMemo(() => {
    if (!bets) return [];
    return Object.entries(bets)
      .filter(([_, stake]) => stake != null && stake > 0)
      .map(([key, stake]) => {
        const betType: ParityBetType = isNaN(Number(key))
          ? (key as ParityBetType)
          : (Number(key) as ParityNumber);
        const mult = getMultiplierForBet(betType, winningNumber);
        const payout = Math.round((stake as number) * mult * 100) / 100;
        const isWin = mult > 0;
        return {
          key,
          betType,
          stake: stake as number,
          mult,
          payout,
          isWin,
        };
      });
  }, [bets, winningNumber]);

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-2.5">
      <div className="w-full rounded-(--g-radius-lg) border border-(--g-border) bg-(--g-surface-2)/70 px-2.5 py-3 flex flex-col items-center gap-2.5 text-center">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-(--g-muted)">
          <span>Period</span>
          <span className="font-mono text-white font-bold">#{periodId}</span>
        </div>

        {/* Large Winning Ball */}
        <div className="relative my-0.5 flex items-center justify-center">
          <div
            className={cn(
              'size-20 rounded-full flex items-center justify-center text-3xl font-black text-white ring-4 ring-white/20 select-none',
              ballBg,
              ballShadow,
            )}
          >
            {winningNumber}
          </div>
        </div>

        {/* Badges of winning colors */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {winningColors.map((color) => {
            const isGreen = color === 'green';
            const isRed = color === 'red';
            const isViolet = color === 'violet';

            return (
              <span
                key={color}
                className={cn(
                  'rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide border',
                  isGreen && 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
                  isRed && 'bg-rose-500/20 text-rose-400 border-rose-500/40',
                  isViolet && 'bg-purple-500/20 text-purple-400 border-purple-500/40',
                )}
              >
                {color}
              </span>
            );
          })}
        </div>

        {/* Placed Bets by Player */}
        {placedBets.length > 0 && (
          <div className="mt-1 flex w-full flex-col gap-2 border-t border-(--g-border)/70 pt-2.5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-(--g-muted)">
                Your Placed Bets ({placedBets.length})
              </span>
              <span className="text-[11px] font-mono font-semibold text-(--g-muted)">
                Total: ${formatMoney(placedBets.reduce((acc, b) => acc + b.stake, 0))}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              {placedBets.map((b) => (
                <div
                  key={b.key}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-xs transition-colors',
                    b.isWin
                      ? 'border-emerald-500/40 bg-emerald-950/25'
                      : 'border-(--g-border)/60 bg-(--g-surface-3)/50',
                  )}
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <ParityBetBadge betType={b.betType} size="sm" />
                    <span className="font-semibold text-white whitespace-nowrap">
                      {getParityBetLabel(b.betType)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-[11px] shrink-0 whitespace-nowrap">
                    <span className="text-(--g-muted)">${formatMoney(b.stake)}</span>
                    <span className="text-(--g-muted)/50">→</span>
                    {b.isWin ? (
                      <span className="font-bold text-emerald-400">
                        +${formatMoney(b.payout)}{' '}
                        <span className="text-[10px] text-emerald-300/80">({b.mult}x)</span>
                      </span>
                    ) : (
                      <span className="font-semibold text-rose-400">
                        $0.00
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
