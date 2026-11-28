/**
 * Art for the "depth" skin (see ./depth.css). Only Bingo draws differently here:
 * the original glossy gradient balls and the neon daub fill. Every other slot
 * keeps the built-in design.
 */
import type { CSSProperties } from 'react';

import { cn } from '../lib/cn';
import { registerGameSkin, type GameAssetMap, type GameAssetRenderProps } from '../skin';

/** Ball gradient, rim and glow per number range (1-10, 11-20 … 41-50). */
const BALL: Record<string, { bg: string; rim: string; glow: string }> = {
  danger: { bg: 'linear-gradient(135deg, #fb7185, #ef4444 50%, #be123c)', rim: 'rgb(253 164 175 / 0.4)', glow: 'rgb(244 63 94 / 0.45)' },
  info: { bg: 'linear-gradient(135deg, #38bdf8, #3b82f6 50%, #4338ca)', rim: 'rgb(125 211 252 / 0.4)', glow: 'rgb(14 165 233 / 0.45)' },
  success: { bg: 'linear-gradient(135deg, #6ee7b7, #22c55e 50%, #047857)', rim: 'rgb(110 231 183 / 0.4)', glow: 'rgb(16 185 129 / 0.45)' },
  violet: { bg: 'linear-gradient(135deg, #c084fc, #d946ef 50%, #6b21a8)', rim: 'rgb(216 180 254 / 0.4)', glow: 'rgb(168 85 247 / 0.45)' },
  gold: { bg: 'linear-gradient(135deg, #fcd34d, #eab308 50%, #b45309)', rim: 'rgb(253 230 138 / 0.5)', glow: 'rgb(245 158 11 / 0.45)' },
};

/** Bingo: glossy ball with a top highlight; the number is drawn on top by the game. */
function DepthBingoBall({ className, style, data }: GameAssetRenderProps) {
  const b = BALL[String(data?.tone)] ?? BALL.gold!;
  return (
    <span
      aria-hidden
      className={cn('rounded-full', className)}
      style={{
        ...style,
        background: b.bg,
        border: `1px solid ${b.rim}`,
        boxShadow: `0 4px 12px ${b.glow}`,
      }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{ background: 'linear-gradient(180deg, rgb(255 255 255 / 0.4), transparent 50%, rgb(0 0 0 / 0.35))' }}
      />
    </span>
  );
}

const DAUB: CSSProperties = {
  background: 'linear-gradient(180deg, #18f396, #0fd27f)',
  boxShadow: '0 2px 8px rgb(24 243 150 / 0.3)',
};

/** Bingo: neon green fill over a daubed cell; the number is drawn on top by the game. */
function DepthBingoDaub({ className, style }: GameAssetRenderProps) {
  return <span aria-hidden className={className} style={{ ...style, ...DAUB }} />;
}

const assets: Partial<GameAssetMap> = {
  'bingo-ball': DepthBingoBall,
  'bingo-daub': DepthBingoDaub,
};

registerGameSkin('depth', { assets });
