import type { CSSProperties, ReactNode } from 'react';
import { GameAsset, cn } from '../../core';
import type { FishPrawnCrabBet, FishPrawnCrabColor, FishPrawnCrabSymbol } from '../types';
import { COLOR_FILL, symbolFill } from '../utils/colorStyle';
import { COLORS } from '../utils/fishPrawnCrab';

/** The darker marks drawn over a symbol: scales, shell lines, gills. */
const MARK = 'oklch(0 0 0 / 0.32)';
/** The rooster's beak and feet. */
const HORN = 'var(--g-gold, #F5B83D)';

const Eye = ({ cx, cy, r = 2.2 }: { cx: number; cy: number; r?: number }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill="white" />
    <circle cx={cx} cy={cy} r={r * 0.52} fill="#14161c" />
  </>
);

/** A shape on the right, and the same again mirrored on the left. */
const Mirrored = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 48 0)">{children}</g>
  </>
);

const ART: Record<FishPrawnCrabSymbol, ReactNode> = {
  fish: (
    <>
      <path d="M3 24C8 14 17 10 26 11c6 .7 10 4 12.500 7.500L44 12.500c1-1.100 2.500-.5 2.500 1v21c0 1.500-1.500 2.100-2.500 1l-5.500-6C36 33 32 36.300 26 37 17 38 8 34 3 24Z" />
      <path d="M19 11.300C21 7 26 4.500 31 5c-1.500 2.500-1.500 5-1 7.300ZM21 36.800c1.500 3.200 5 5.700 9 5.700-1.200-2-1.500-4-1-6.500Z" />
      <path d="M20 24c3-2 7-1.500 9 1-2.500 2.500-6 2.500-9-1Z" fill={MARK} />
      <g fill="none" stroke={MARK} strokeWidth="1.800" strokeLinecap="round">
        <path d="M14.500 14.500c3 5.500 3 13.500 0 19" />
        <path d="M31 17.500c2 2.200 2 4.300.5 6.500M35 19.500c1.500 1.700 1.500 3.300.3 5" />
      </g>
      <Eye cx={9.800} cy={21} />
    </>
  ),
  crab: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round">
        <Mirrored>
          <path d="M37 28l7-3M36.500 32l7.500 1M34 36l7 5M35 21l4-6" />
        </Mirrored>
        <path d="M20 18v-5M28 18v-5" />
      </g>
      <Mirrored>
        <path d="M38.500 16c4.500-.5 7-4.500 5.500-9-1.500 1.700-3 2.500-5 2.500.3-2-.3-4-2-5.500-2.500 4-2.700 9 1.500 12Z" />
      </Mirrored>
      <path d="M10 27c0-7 6-10 14-10s14 3 14 10-6 12-14 12-14-5-14-12Z" />
      <g fill="none" stroke={MARK} strokeWidth="1.800" strokeLinecap="round">
        <path d="M17 25c3 3 11 3 14 0M20 32c2 1.500 6 1.500 8 0" />
      </g>
      <Eye cx={20} cy={12.500} />
      <Eye cx={28} cy={12.500} />
    </>
  ),
  gourd: (
    <>
      <path d="M24 9c0-2 .5-4 2-6" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M26 6.500c3-3.500 8-4 12-1.500-3 4-8.500 4.800-12 1.500Z" />
      <path d="M24 8c4.500 0 7.500 3 7.500 7 0 3-1.500 5.500-3 7.500 6 2.500 10 7.500 10 13 0 6.500-6.500 10-14.500 10S9.500 42 9.500 35.500c0-5.500 4-10.500 10-13-1.500-2-3-4.500-3-7.500 0-4 3-7 7.500-7Z" />
      <path d="M19 22.500c3 1.800 7 1.800 10 0" fill="none" stroke={MARK} strokeWidth="2" strokeLinecap="round" />
      <g fill="none" stroke="white" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round">
        <path d="M15.500 35c0-3.500 1.500-6 4-7.500M20.500 14.500c0-1.500.8-2.500 2-3" />
      </g>
    </>
  ),
  deer: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round">
        <Mirrored>
          <path d="M27.500 22c.5-6 3-11 8.500-15.500M29.700 14.500l7.300.5M32.800 10.500l-.3-7M36 6.500l5-1.500" />
        </Mirrored>
      </g>
      <Mirrored>
        <path d="M31.500 25c4.500 1 8.500-.5 11-4-4-1.500-8.500-1-12 1.500Z" />
      </Mirrored>
      <path d="M24 45c-2.500 0-4.500-2.500-5.500-6l-3-11.500C14.700 24 18 21.500 24 21.500s9.300 2.500 8.500 6L29.500 39c-1 3.500-3 6-5.500 6Z" />
      <ellipse cx="24" cy="41" rx="2.800" ry="2" fill={MARK} />
      <Eye cx={19.700} cy={30} r={2} />
      <Eye cx={28.300} cy={30} r={2} />
    </>
  ),
  prawn: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round">
        <path d="M8 14C5.500 11 3.500 7.500 3 3.500M7.500 15.500c-2.500-.5-4.800-2-6-4.500" />
        <path d="M15 19.300l-2.500 5.700M19.500 19.300L18 26M24 20l-.5 6.500M28 23l.5 6" />
      </g>
      <path d="M6 13.500c6-6 16-7.500 24-4 9 4 14 12.500 12 21.500-1.500 6.500-7 11-13.500 11.500L27 37l-7 9c-.7.500-1.700 0-1.500-1l1.300-4.500-6.300.5c-1 0-1.500-1-.7-1.700l6.700-4.300 3 .5c5 0 8.500-3.500 8.500-8 0-5.500-5-9-11.500-8.500C14 19.500 8.500 18.500 6 13.500Z" />
      <g fill="none" stroke={MARK} strokeWidth="1.700" strokeLinecap="round">
        <path d="M24 8c0 4-1 8-2.500 11M32 10.500c-2 3.500-4.500 7-6.500 9.200M38.500 16.500c-3.500 2-7 4-9.500 6.500M42 24c-3.500 1-7.500 1.800-11 2.500M41.500 32c-3.500-.5-7.500-1-11-1.700M36.500 39.500c-2.500-2-5.500-4-8.200-5.500" />
      </g>
      <Eye cx={12} cy={13} r={2} />
    </>
  ),
  rooster: (
    <>
      <g fill="none" stroke={HORN} strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 37.500V44h-4.500M29 37.500V44h-4.500" />
      </g>
      <path d="M11.300 13l-6.500 2.200 6.500 2Z" fill={HORN} />
      <path d="M30 26c-1.500-9 3-16.500 11-20-1 3-1 5.500 0 8 2-1.500 4-2 6-1.700-1.500 3.700-3.500 6.700-6 8.900 1.500-.2 3 .1 4.500.8C42 26.500 35.500 28.500 30 26Z" />
      <path d="M11.500 19c-.5 6 1 11 4.500 14.500S25 38.500 30 37.300c6.500-1.500 10.500-6.300 11-12.300-3.500 3-8.500 3.500-12.500 1.500S22.500 20.500 22 16.500c-.5-5-3.500-7-6.200-7-3.300 0-4.800 2.500-4.800 4.500Z" />
      <path d="M11.500 10c-1-1.500-.5-3.500 1.200-3.500 0-2 2.300-3.500 3.800-1.800 1-1.700 3.800-1 3.500 1.300 1.700.3 2 2.500.7 4-2.700-1.500-6.200-1.500-9.200 0ZM11 17.500c-1.500 1.500-1.200 4.500.5 5.300 1.300-1.300 1.300-3.800.7-5.300Z" />
      <path d="M21 27c3-1.200 7 .5 8.500 4-3.500 2.500-7.500 1-8.500-4Z" fill={MARK} />
      <Eye cx={15.500} cy={13.500} r={1.900} />
    </>
  ),
};

/** One symbol, in its color, or the skin's `fish-prawn-crab-symbol-<symbol>` art. */
export function SymbolIcon({
  symbol,
  className,
  style,
}: {
  symbol: FishPrawnCrabSymbol;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <GameAsset
      slot={`fish-prawn-crab-symbol-${symbol}`}
      data={{ symbol }}
      className={className}
      style={style}
      fallback={
        <svg
          aria-hidden
          viewBox="0 0 48 48"
          className={cn('shrink-0', className)}
          fill="currentColor"
          style={{ color: symbolFill(symbol), ...style }}
        >
          {ART[symbol]}
        </svg>
      }
    />
  );
}

/** A color bet's dice, as dots: one, two side by side, or three in a triangle. */
export function ColorPips({
  color,
  count,
  className,
}: {
  color: FishPrawnCrabColor;
  count: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn('inline-flex flex-col items-center gap-[12%]', className)} style={{ color: COLOR_FILL[color] }}>
      {count === 3 ? <span className="fpc-pip" /> : null}
      <span className="flex items-center gap-[0.14em]">
        {Array.from({ length: count === 1 ? 1 : 2 }, (_, i) => (
          <span key={i} className="fpc-pip" />
        ))}
      </span>
    </span>
  );
}

/** What a bet backs, small: for the players panel and the verifier. */
export function BetGlyph({ bet, className }: { bet: FishPrawnCrabBet; className?: string }) {
  const icon = 'size-4.5';
  const row = cn('inline-flex items-center gap-0.5', className);
  switch (bet.kind) {
    case 'single':
      return (
        <span className={row}>
          <SymbolIcon symbol={bet.symbol} className={icon} />
        </span>
      );
    case 'pair':
    case 'triple':
      return (
        <span className={row}>
          {Array.from({ length: bet.kind === 'pair' ? 2 : 3 }, (_, i) => (
            <SymbolIcon key={i} symbol={bet.symbol} className={icon} />
          ))}
        </span>
      );
    case 'combo':
      return (
        <span className={row}>
          <SymbolIcon symbol={bet.symbols[0]} className={icon} />
          <SymbolIcon symbol={bet.symbols[1]} className={icon} />
        </span>
      );
    case 'color':
      return (
        <span className={row}>
          <ColorPips color={bet.color} count={bet.count} className="text-[11px]" />
        </span>
      );
    case 'any-color':
      return (
        <span className={row}>
          {COLORS.map((color) => (
            <ColorPips key={color} color={color} count={3} className="text-[7px]" />
          ))}
        </span>
      );
    case 'any-triple':
      return <span className={cn('font-semibold text-(--g-muted)', className)}>Any Triple</span>;
  }
}
