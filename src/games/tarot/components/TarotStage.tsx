import {
  StageResultToast,
  StageStatus,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { useTarotStore } from '../store/tarotStore';
import { TarotCard } from './TarotCard';
import type { TarotCardData } from '../types';

function getFormulaFactorStyle(
  card: TarotCardData | null,
  isRevealed: boolean,
  isMiddle = false,
) {
  if (!isRevealed || !card) {
    return 'bg-white/5 text-white/30 border border-white/10';
  }

  if (card.isBust) {
    return 'bg-red-500/25 text-red-400 border border-red-500/60 shadow-[0_0_12px_rgba(239,68,68,0.4)]';
  }

  if (isMiddle || card.arcana === 'major') {
    return 'bg-amber-500/25 text-amber-300 border border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.45)] scale-105';
  }

  switch (card.suit) {
    case 'wands':
      return 'bg-orange-500/25 text-orange-300 border border-orange-400/60 shadow-[0_0_12px_rgba(249,115,22,0.4)]';
    case 'pentacles':
      return 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/60 shadow-[0_0_12px_rgba(16,185,129,0.4)]';
    case 'swords':
      return 'bg-indigo-500/25 text-indigo-300 border border-indigo-400/60 shadow-[0_0_12px_rgba(129,140,248,0.4)]';
    case 'cups':
    default:
      return 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/60 shadow-[0_0_12px_rgba(6,182,212,0.4)]';
  }
}

export function TarotStage() {
  const cards = useTarotStore((s) => s.cards);
  const revealed = useTarotStore((s) => s.revealed);
  const status = useTarotStore((s) => s.status);
  const totalMultiplier = useTarotStore((s) => s.totalMultiplier);
  const lastResult = useTarotStore((s) => s.lastResult);

  const isSettled = status === 'settled';

  return (
    <div className="relative w-full min-h-[380px] sm:min-h-[500px] flex flex-col items-center justify-between px-0.5 py-2 sm:p-6 select-none overflow-hidden">
      {/* Result Toast Notification (matching Twist, Drill, Mines, Bars) */}
      <StageResultToast
        show={isSettled && !!lastResult}
        resultKey={`${lastResult?.id}-${lastResult?.outcome}-${lastResult?.finalMultiplier}-${lastResult?.payout}`}
        tone={
          !lastResult || lastResult.finalMultiplier === 0 || lastResult.outcome === 'loss'
            ? 'loss'
            : lastResult.finalMultiplier >= 10
              ? 'gold'
              : 'win'
        }
        label={
          !lastResult || lastResult.finalMultiplier === 0 || lastResult.outcome === 'loss'
            ? 'TAROT BUSTED'
            : lastResult.finalMultiplier >= 10
              ? 'MEGA WIN'
              : 'YOU WON'
        }
        value={
          lastResult?.outcome === 'win'
            ? `+$${formatMoney(lastResult.payout)}`
            : '$0.00'
        }
        detail={
          lastResult?.outcome === 'win'
            ? `Cashed out @ ${formatMultiplier(lastResult.finalMultiplier)}`
            : '0.00x Bust Card Revealed'
        }
      />

      {/* Real-time Interactive Multiplier Formula Bar (Fixed tab widths w-[56px] sm:w-[74px] to eliminate fluctuation) */}
      <div
        className="relative z-10 w-full max-w-[560px] mx-auto flex items-center justify-center gap-1 sm:gap-2.5 py-1.5 sm:py-2 px-2 sm:px-4 rounded-full bg-(--g-surface-2) border border-(--g-border)/60 transition-all duration-300"
      >
        {/* Left Card Factor (Fixed tab width) */}
        <div
          className={`w-[56px] sm:w-[74px] h-7 sm:h-9 flex items-center justify-center rounded-full text-xs sm:text-sm font-mono font-bold transition-all duration-300 ${getFormulaFactorStyle(
            cards.left,
            revealed.left,
            false,
          )}`}
        >
          <span>{revealed.left ? (cards.left?.isBust ? '0x' : `${cards.left?.multiplier.toFixed(2)}x`) : '?'}</span>
        </div>

        <span className="text-white/40 font-bold text-xs sm:text-sm select-none">×</span>

        {/* Middle (Base) Factor (Fixed tab width) */}
        <div
          className={`w-[56px] sm:w-[74px] h-7 sm:h-9 flex items-center justify-center rounded-full text-xs sm:text-sm font-mono font-black transition-all duration-300 ${getFormulaFactorStyle(
            cards.middle,
            revealed.middle,
            true,
          )}`}
        >
          <span>{revealed.middle ? `${cards.middle?.multiplier.toFixed(2)}x` : '?'}</span>
        </div>

        <span className="text-white/40 font-bold text-xs sm:text-sm select-none">×</span>

        {/* Right Card Factor (Fixed tab width) */}
        <div
          className={`w-[56px] sm:w-[74px] h-7 sm:h-9 flex items-center justify-center rounded-full text-xs sm:text-sm font-mono font-bold transition-all duration-300 ${getFormulaFactorStyle(
            cards.right,
            revealed.right,
            false,
          )}`}
        >
          <span>{revealed.right ? (cards.right?.isBust ? '0x' : `${cards.right?.multiplier.toFixed(2)}x`) : '?'}</span>
        </div>

        <span className="text-white/40 font-bold text-xs sm:text-sm select-none">=</span>

        {/* Total Multiplier Result (Fixed tab width to avoid fluctuation) */}
        <div
          className={`w-[66px] sm:w-[84px] h-7 sm:h-9 flex items-center justify-center rounded-full text-xs sm:text-sm font-mono font-black transition-all duration-300 ${
            isSettled
              ? totalMultiplier > 0
                ? 'bg-gradient-to-r from-amber-500/30 via-yellow-500/30 to-amber-500/30 text-amber-300 border border-amber-400/60 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105'
                : 'bg-red-500/25 text-red-400 border border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.35)]'
              : 'bg-white/5 text-white/30 border border-white/10'
          }`}
        >
          <span>{isSettled ? `${totalMultiplier.toFixed(2)}x` : '—'}</span>
        </div>
      </div>

      {/* 3 Large 3D Tarot Cards Spread on Stake-style Caddy Tray */}
      <div className="relative z-10 w-full max-w-[800px] my-auto py-2 sm:py-4 px-0.5 sm:px-4">

        {/* 3 Cards Grid with Connector Rivets */}
        <div className="relative z-10 grid grid-cols-3 gap-1 sm:gap-4 items-center justify-items-center">
          {/* Left Minor Arcana Card */}
          <TarotCard
            card={cards.left}
            isFlipped={revealed.left}
            position="left"
            isActiveFlipping={status === 'flipping_left'}
          />

          {/* Middle Major Arcana Card (Prominent & Center) */}
          <div className="w-full flex justify-center -translate-y-2 sm:-translate-y-3">
            <TarotCard
              card={cards.middle}
              isFlipped={revealed.middle}
              position="middle"
              isActiveFlipping={status === 'flipping_middle'}
            />
          </div>

          {/* Right Minor Arcana Card */}
          <TarotCard
            card={cards.right}
            isFlipped={revealed.right}
            position="right"
            isActiveFlipping={status === 'flipping_right'}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Standard GameZone StageStatus for top-left header
 */
export function TarotStatus() {
  const status = useTarotStore((s) => s.status);
  const lastResult = useTarotStore((s) => s.lastResult);

  if (
    status === 'dealing' ||
    status === 'flipping_middle' ||
    status === 'flipping_left' ||
    status === 'flipping_right'
  ) {
    return (
      <StageStatus tone="info" live>
        Revealing Cards...
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    return lastResult.outcome === 'win' ? (
      <StageStatus tone="win">Won ${formatMoney(lastResult.payout)}</StageStatus>
    ) : (
      <StageStatus tone="loss">Tarot Busted</StageStatus>
    );
  }
  return <StageStatus>Ready to Deal</StageStatus>;
}

export { TarotRecent } from './TarotHistory';

