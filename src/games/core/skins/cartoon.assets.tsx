/**
 * Art for the "cartoon" skin, registered through the asset-slot system. Shows
 * how a skin swaps game elements for its own art; every slot not listed here
 * keeps the built-in design (the fallback).
 *
 * An asset can be an image URL, a React element or a component. Components get
 * `{ slot, className, style, data }` (`data` carries call-site info such as the
 * tone of a gem) and may use CSS variables, so they follow the active palette.
 */
import { registerGameSkin, type GameAssetMap, type GameAssetRenderProps } from '../skin';
import { TONE_COLOR, type DepthTone } from '../depth/tones';
import { cardsAssets } from './cartoon/cards.assets';
import { stageAAssets } from './cartoon/stageA.assets';
import { stageBAssets } from './cartoon/stageB.assets';
import { stageDAssets } from './cartoon/stageD.assets';

const INK = '#1a1a1a';

function CartoonGem({ className, style, data }: GameAssetRenderProps) {
  const c = TONE_COLOR[(data?.tone as DepthTone | undefined) ?? 'success'];
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path d="M12 22 22 8h20l10 14-20 34z" fill={c} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M12 22h40M22 8l6 14 4 34M42 8l-6 14-4 34" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="m18 17 5-5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

function CartoonBomb({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <path d="M40 16q5-8 11-4" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="30" cy="38" r="20" fill="#3b3b4f" stroke={INK} strokeWidth="4" />
      <rect x="33" y="12" width="12" height="9" rx="2" fill="#8a8aa0" stroke={INK} strokeWidth="3" transform="rotate(24 39 16)" />
      <path d="m53 6 2 5 5 1-4 3 1 5-4-3-5 2 2-5-3-4 5 0z" fill="#ffc400" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="23" cy="35" r="4" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="37" cy="35" r="4" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="36" r="1.8" fill={INK} />
      <circle cx="38" cy="36" r="1.8" fill={INK} />
      <path d="M24 46q6 5 12 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function CartoonChip({ className, style, data }: GameAssetRenderProps) {
  const c = TONE_COLOR[(data?.tone as DepthTone | undefined) ?? 'accent'];
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <circle cx="32" cy="32" r="29" fill={c} stroke={INK} strokeWidth="4" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="6 5" />
      <circle cx="32" cy="32" r="29" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 8" opacity=".9" transform="rotate(8 32 32)" />
    </svg>
  );
}

function CartoonCardBack({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 90" className={className} style={style} preserveAspectRatio="none" aria-hidden>
      <rect x="2" y="2" width="60" height="86" rx="8" fill="#ff5a36" stroke={INK} strokeWidth="4" />
      <rect x="9" y="9" width="46" height="72" rx="5" fill="#ffe9a8" stroke={INK} strokeWidth="2.5" />
      <path d="m32 22 5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ffc400" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Registers the cartoon art. Add slots here as games expose them (see SKINNING.md). */
const assets: Partial<GameAssetMap> = {
  // per-game art (one file per group of games, see ./cartoon/)
  ...stageAAssets,
  ...stageBAssets,
  ...cardsAssets,
  ...stageDAssets,
  // shared pieces
  gem: CartoonGem,
  bomb: CartoonBomb,
  chip: CartoonChip,
  'card-back': CartoonCardBack,
};

registerGameSkin('cartoon', { assets });
