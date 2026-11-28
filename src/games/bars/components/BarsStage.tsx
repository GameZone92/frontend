import { memo, useRef, useEffect } from 'react';
import { useBarsStore } from '../store/barsStore';
import { formatMoney, formatMultiplier } from '../../core';
import { StageStatus } from '../../core/frame/StageStatus';
import { StageResultToast } from '../../core/frame/StageResultToast';
import { BarTile } from './BarTile';
import { TOTAL_BARS } from '../utils/bars';
import '../skin.css';

/** Ready / Revealing / Win status pill for the stage header */
export function BarsStatus() {
  const status = useBarsStore((s) => s.status);
  const lastResult = useBarsStore((s) => s.lastResult);
  const selectedCount = useBarsStore((s) => s.selectedIndices.length);

  if (status === 'rolling') {
    return (
      <StageStatus tone="gold" live>
        Revealing Bars...
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    if (lastResult.multiplier >= 1.0) {
      return (
        <StageStatus tone="win">
          WIN ${formatMoney(lastResult.payout)} ({formatMultiplier(lastResult.multiplier).toUpperCase()})
        </StageStatus>
      );
    }
    return (
      <StageStatus tone="loss">
        {lastResult.multiplier > 0 ? `${formatMultiplier(lastResult.multiplier)} · Loss` : '0.00x · No Win'}
      </StageStatus>
    );
  }
  return (
    <StageStatus tone={selectedCount === 5 ? 'accent' : 'neutral'}>
      {selectedCount > 0 ? `Picks: ${selectedCount} / 5` : 'Pick up to 5 Bars'}
    </StageStatus>
  );
}

export const BarsStage = memo(function BarsStage() {
  const status = useBarsStore((s) => s.status);
  const selectedIndices = useBarsStore((s) => s.selectedIndices);
  const allMultipliers = useBarsStore((s) => s.allMultipliers);
  const revealedAll = useBarsStore((s) => s.revealedAll);
  const lastResult = useBarsStore((s) => s.lastResult);
  const togglePick = useBarsStore((s) => s.togglePick);
  const isRequesting = useBarsStore((s) => s.isRequesting);

  const isRolling = status === 'rolling';
  const isSettled = status === 'settled';


  const hitItemRef = useRef<HTMLDivElement>(null);

  // Smoothly scroll the hit tier into view on mobile
  useEffect(() => {
    if (isSettled && hitItemRef.current) {
      hitItemRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [isSettled, lastResult]);

  return (
    <div className="relative flex flex-1 w-full min-h-0 frame-sm:min-h-[520px] frame-wide:min-h-[580px] flex-col items-center justify-between py-1 frame-sm:py-6 select-none">
      {/* Result Toast Notification */}
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.multiplier}-${lastResult?.payout}`}
        tone={
          !lastResult || lastResult.multiplier < 1.0
            ? 'loss'
            : lastResult.multiplier >= 10
              ? 'gold'
              : 'win'
        }
        label={
          !lastResult || lastResult.multiplier === 0
            ? 'NO WIN'
            : lastResult.multiplier < 1.0
              ? 'LOSS'
              : lastResult.multiplier >= 10
                ? 'MEGA WIN'
                : lastResult.multiplier >= 2.0
                  ? 'BIG WIN'
                  : 'WIN'
        }
        value={
          lastResult?.payout && lastResult.payout > 0
            ? `${lastResult.multiplier >= 1.0 ? '+' : '−'}$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={formatMultiplier(lastResult?.multiplier ?? 0)}
      />

      {/* 5x6 Grid Arena Container */}
      <div className="relative z-10 w-full max-w-[720px] flex flex-col gap-2 frame-sm:gap-4 my-auto">
        {/* 5x6 Grid Arena of 30 Gold Bullion Bars */}
        <div className="g-bars-tray w-full p-2.5 frame-sm:p-5 relative">
          {/* Subtle Ambient Radial Glow */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center -z-10 opacity-35">
            <div className="w-[85%] h-[75%] bg-emerald-500/10 rounded-full blur-3xl" />
          </div>

          <div className="grid grid-cols-5 gap-2 frame-sm:gap-3.5 w-full">
            {Array.from({ length: TOTAL_BARS }).map((_, index) => {
              const isSelected = selectedIndices.includes(index);
              const isRevealed = Boolean(
                (isSelected && isRolling) ||
                (isSettled && (isSelected || revealedAll)),
              );
              const multiplier = allMultipliers[index];

              return (
                <BarTile
                  key={index}
                  index={index}
                  isSelected={isSelected}
                  isRevealed={isRevealed}
                  multiplier={multiplier}
                  isRolling={isRolling}
                  disabled={isRolling || isRequesting}
                  onClick={() => togglePick(index)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});
