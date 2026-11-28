import { memo, useState } from 'react';
import type { DiamondColor, DiamondCombination } from '../types';
import { getDiamondsPaytable, type PaytableItem } from '../utils/diamonds';
import { MiniGemIcon } from './DiamondsGemGraphic';
import { formatMoney } from '../../core';

interface DiamondsPaytableProps {
  currentCombination: DiamondCombination | null;
  diamonds: DiamondColor[];
  bet: number;
  isSettled: boolean;
}

type PaytableDiamondVariant = 'blue' | 'green-outline' | 'gray-solid' | 'gray-wireframe';

/**
 * Authentic Stake Diamonds Paytable Diamond Icon
 * - blue: Solid vibrant blue fill (#3b82f6)
 * - green-outline: Hollow green wireframe stroke (#22c55e)
 * - gray-solid: Muted slate filled silhouette
 * - gray-wireframe: Muted slate hollow outline
 */
function PaytableDiamond({
  variant,
  size = 18,
}: {
  variant: PaytableDiamondVariant;
  size?: number;
}) {
  if (variant === 'blue') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block drop-shadow-sm select-none"
      >
        <polygon
          points="6,5 18,5 22,10 12,21 2,10"
          fill="var(--g-success)"
          stroke="color-mix(in oklab, var(--g-success) 80%, black)"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (variant === 'green-outline') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none"
      >
        <polygon
          points="6,5 18,5 22,10 12,21 2,10"
          fill="transparent"
          stroke="var(--g-success)"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (variant === 'gray-wireframe') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none"
      >
        <polygon
          points="6,5 18,5 22,10 12,21 2,10"
          fill="transparent"
          stroke="color-mix(in oklab, var(--g-surface-2) 70%, black)"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  // gray-solid
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block opacity-60 select-none"
    >
      <polygon
        points="6,5 18,5 22,10 12,21 2,10"
        fill="color-mix(in oklab, var(--g-surface-2) 70%, black)"
        stroke="var(--g-border)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export const DiamondsPaytable = memo(function DiamondsPaytable({
  currentCombination,
  diamonds,
  bet,
  isSettled,
}: DiamondsPaytableProps) {
  // Allow user to hover any row to inspect profit, chance, and icon preview
  const [hoveredTier, setHoveredTier] = useState<DiamondCombination | null>(null);

  // Default active tier: when settled use winning combination; when idle before bet default to 'no_match' (matching Stake screenshot Image 1 & 2)
  const defaultTier: DiamondCombination =
    isSettled && currentCombination ? currentCombination : 'no_match';
  const activeTier = hoveredTier ?? defaultTier;

  // Analyze settled diamonds to group colors by frequency for the active hit row icons
  const colorGroups = (() => {
    const map = new Map<DiamondColor, number>();
    diamonds.forEach((c) => map.set(c, (map.get(c) ?? 0) + 1));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  })();

  const primaryGroup = colorGroups[0];
  const secondaryGroup = colorGroups[1];

  /**
   * Render the 5 paytable icons matching Stake images 1, 2, 3, 4, 5
   * - When hovered: lights up with Blue solid / Green outline preview
   * - When hit after round: displays actual dealt colors or preview
   * - When inactive: displays subtle gray silhouettes / wireframes
   */
  const renderRowIcons = (tier: PaytableItem, isHighlighted: boolean, isHit: boolean) => {
    // 1. If round settled, NOT currently hovering another tier, and this tier was HIT:
    // Render actual dealt gem colors/shapes
    if (isHit && isSettled && hoveredTier === null) {
      if (tier.combination === 'five_of_a_kind' && primaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(5)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
          </div>
        );
      }
      if (tier.combination === 'four_of_a_kind' && primaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(4)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'full_house' && primaryGroup && secondaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(3)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
            {[...Array(2)].map((_, i) => (
              <MiniGemIcon key={`sec-${i}`} color={secondaryGroup[0]} active size={16} />
            ))}
          </div>
        );
      }
      if (tier.combination === 'three_of_a_kind' && primaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(3)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'two_pair' && primaryGroup && secondaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(2)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
            {[...Array(2)].map((_, i) => (
              <MiniGemIcon key={`sec-${i}`} color={secondaryGroup[0]} active size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'one_pair' && primaryGroup) {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(2)].map((_, i) => (
              <MiniGemIcon key={i} color={primaryGroup[0]} active size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      // No match
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(5)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }

    // 2. When this row is HIGHLIGHTED (Hovered or Active preview) -> Exactly matching Stake Images 3, 4, 5
    if (isHighlighted) {
      if (tier.combination === 'five_of_a_kind') {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(5)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
          </div>
        );
      }
      if (tier.combination === 'four_of_a_kind') {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(4)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'full_house') {
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(3)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
            {[...Array(2)].map((_, i) => (
              <PaytableDiamond key={`h-${i}`} variant="green-outline" size={16} />
            ))}
          </div>
        );
      }
      if (tier.combination === 'three_of_a_kind') {
        // Image 5: 3 Blue solid + 2 Gray solid
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(3)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'two_pair') {
        // Image 4: 2 Blue solid + 2 Green outline + 1 Gray solid
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(2)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
            {[...Array(2)].map((_, i) => (
              <PaytableDiamond key={`tp-${i}`} variant="green-outline" size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      if (tier.combination === 'one_pair') {
        // Image 3: 2 Blue solid + 3 Gray solid
        return (
          <div className="flex items-center gap-1.5">
            {[...Array(2)].map((_, i) => (
              <PaytableDiamond key={i} variant="blue" size={16} />
            ))}
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
            <PaytableDiamond variant="gray-solid" size={16} />
          </div>
        );
      }
      // no_match (Image 2): 5 Gray solid
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(5)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }

    // 3. Default Inactive Rows (When not hovered / not active) -> Exactly matching Stake Images 1, 2
    if (tier.combination === 'five_of_a_kind') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(5)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }
    if (tier.combination === 'four_of_a_kind') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(4)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }
    if (tier.combination === 'full_house') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(3)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
          {[...Array(2)].map((_, i) => (
            <PaytableDiamond key={`h-${i}`} variant="gray-wireframe" size={16} />
          ))}
        </div>
      );
    }
    if (tier.combination === 'three_of_a_kind') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(3)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }
    if (tier.combination === 'two_pair') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(2)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
          {[...Array(2)].map((_, i) => (
            <PaytableDiamond key={`tp-${i}`} variant="gray-wireframe" size={16} />
          ))}
        </div>
      );
    }
    if (tier.combination === 'one_pair') {
      return (
        <div className="flex items-center gap-1.5">
          {[...Array(2)].map((_, i) => (
            <PaytableDiamond key={i} variant="gray-solid" size={16} />
          ))}
        </div>
      );
    }
    // no_match
    return (
      <div className="flex items-center gap-1.5">
        {[...Array(5)].map((_, i) => (
          <PaytableDiamond key={i} variant="gray-solid" size={16} />
        ))}
      </div>
    );
  };

  // Find active tier details for the tooltip
  const activePaytable = getDiamondsPaytable();
  const activeTierItem = activePaytable.find((t) => t.combination === activeTier) ?? activePaytable[activePaytable.length - 1]!;
  const profitAmount = Math.max(0, activeTierItem.multiplier * bet - bet);

  return (
    <div className="relative flex flex-col min-[640px]:flex-row items-start gap-4 z-20">
      {/* 7 Vertical Paytable Rows (matching Stake screenshot Images 1-5) */}
      <div
        className="flex flex-col gap-1 w-full max-w-[270px]"
        onMouseLeave={() => setHoveredTier(null)}
      >
        {activePaytable.map((tier) => {
          const isHit = currentCombination === tier.combination;
          const isHighlighted = activeTier === tier.combination;

          return (
            <div
              key={tier.combination}
              onMouseEnter={() => setHoveredTier(tier.combination)}
              className={`relative flex items-center justify-between px-3 py-1.5 rounded-lg transition-all duration-150 cursor-pointer ${
                isHighlighted
                  ? 'bg-(--g-surface-3) border border-white/20 shadow-md text-white'
                  : 'bg-(--g-surface-2) hover:bg-(--g-surface-3) border border-white/10 text-(--g-muted)'
              }`}
            >
              {/* Left: 5 mini gem silhouettes / colors */}
              <div className="flex items-center min-w-[130px]">
                {renderRowIcons(tier, isHighlighted, isHit)}
              </div>

              {/* Right: Multiplier */}
              <div className="flex items-center pl-2">
                <span
                  className={`font-mono text-xs font-bold tracking-tight ${
                    isHighlighted ? 'text-white' : 'text-(--g-muted)'
                  }`}
                >
                  {tier.multiplier.toFixed(2)}×
                </span>
              </div>

              {/* Tooltip Card directly aligned with this row on desktop (styled identically to Snakes popover) */}
              {isHighlighted && activeTierItem && (
                <div className="hidden min-[640px]:flex absolute left-[calc(100%+14px)] top-1/2 -translate-y-1/2 z-30 items-center gap-3 bg-(--g-surface) border border-white/10 rounded-2xl p-3 backdrop-blur-md whitespace-nowrap pointer-events-none">
                  {/* Left pointer arrow pointing directly to this row with matching border */}
                  <svg
                    className="absolute -left-2 top-1/2 -translate-y-1/2 w-2 h-3.5 overflow-visible pointer-events-none"
                    viewBox="0 0 8 14"
                    fill="none"
                  >
                    <path
                      d="M9 -0.5L0 7L9 14.5Z"
                      fill="var(--g-surface)"
                    />
                    <path
                      d="M8 0L0 7L8 14"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="1"
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Profit Column */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-(--g-muted)">Profit</span>
                    <div className="flex items-center justify-between gap-2.5 bg-(--g-surface-2) border border-white/10 rounded-xl px-2.5 py-1.5 min-w-[125px]">
                      <span className="font-mono text-xs font-bold text-white tracking-tight">
                        {formatMoney(profitAmount)}
                      </span>
                      {/* Currency badge matching Stake and Snakes */}
                      <span className="flex size-4 items-center justify-center rounded-full text-[9px] font-black bg-(--g-success)/20 text-(--g-success) select-none shrink-0">
                        $
                      </span>
                    </div>
                  </div>

                  {/* Chance Column */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-(--g-muted)">Chance</span>
                    <div className="flex items-center justify-between gap-2 bg-(--g-surface-2) border border-white/10 rounded-xl px-2.5 py-1.5 min-w-[85px]">
                      <span className="font-mono text-xs font-bold text-white tracking-tight">
                        {activeTierItem.probPercent.toFixed(2)}
                      </span>
                      <span className="text-xs font-bold text-(--g-muted)">%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile Tooltip Card (stacked neatly under paytable on screens < 640px) */}
      {activeTierItem && (
        <div className="flex min-[640px]:hidden items-center justify-between gap-3 bg-(--g-surface) border border-white/10 rounded-2xl p-2.5 w-full max-w-[270px]">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold text-(--g-muted)">Profit</span>
            <div className="flex items-center gap-1.5 bg-(--g-surface-2) border border-white/10 rounded-lg px-2 py-1">
              <span className="font-mono text-xs font-bold text-white">
                {formatMoney(profitAmount)}
              </span>
              <span className="size-3.5 rounded-full bg-(--g-success)/20 flex items-center justify-center text-[9px] font-black text-(--g-success)">
                $
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold text-(--g-muted)">Chance</span>
            <div className="flex items-center gap-1 bg-(--g-surface-2) border border-white/10 rounded-lg px-2 py-1">
              <span className="font-mono text-xs font-bold text-white">
                {activeTierItem.probPercent.toFixed(2)}
              </span>
              <span className="text-xs text-(--g-muted)">%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
