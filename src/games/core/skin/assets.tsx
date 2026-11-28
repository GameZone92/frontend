import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ComponentType,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';

import { cn } from '../lib/cn';
import { SkinRootContext, getGameSkin, subscribeGameSkin, useGameSkin } from './skin';

/**
 * Asset slots: every swappable piece of art is rendered through `<GameAsset>`.
 * A skin (or the host) can supply an image URL, a React element or a component
 * for a slot; when nothing is supplied the built-in CSS/SVG design is used.
 *
 * Slot names are open strings. Shared ones are listed in `KNOWN_ASSET_SLOTS`;
 * each game documents its own in its README and in `<game>/theme.ts`.
 */
export type GameAssetSlot = string;

/** Props handed to a component asset. */
export interface GameAssetRenderProps {
  slot: GameAssetSlot;
  className?: string;
  style?: CSSProperties;
  /** Extra data from the call site (e.g. `{ value: 4 }` for a die face). */
  data?: Record<string, unknown>;
}

/** An image URL (absolute, root-relative or data:), an element, or a component. */
export type GameAssetValue =
  | string
  | ReactElement
  | ComponentType<GameAssetRenderProps>;

export type GameAssetMap = Record<GameAssetSlot, GameAssetValue | undefined>;

/** Shared slots used by `core/` itself (games add their own). */
export const KNOWN_ASSET_SLOTS = [
  'gem',
  'bomb',
  'chip',
  'game-logo',
  'card-back',
  'card-suit-spades',
  'card-suit-hearts',
  'card-suit-diamonds',
  'card-suit-clubs',
  'card-court-J',
  'card-court-Q',
  'card-court-K',
] as const;

// ---- registry --------------------------------------------------------------

export interface GameSkinDefinition {
  /** Assets used while this skin is active (merged under `GameAssetsProvider`). */
  assets?: Partial<GameAssetMap>;
}

const registry = new Map<string, GameSkinDefinition>();
const registryListeners = new Set<() => void>();

/**
 * Registers a skin's JS side (its assets). The CSS side is `core/skins/<name>.css`.
 * Safe to call before or after render; mounted games update.
 */
export function registerGameSkin(name: string, def: GameSkinDefinition): void {
  registry.set(name, def);
  registryListeners.forEach((l) => l());
}

function subscribeRegistry(cb: () => void): () => void {
  registryListeners.add(cb);
  return () => registryListeners.delete(cb);
}

// ---- host-level overrides --------------------------------------------------

const AssetsContext = createContext<Partial<GameAssetMap> | null>(null);

/**
 * Supplies assets regardless of skin (the host's own art). Wins over the
 * active skin's assets and over `--g-asset-*` CSS variables.
 */
export function GameAssetsProvider({
  assets,
  children,
}: {
  assets: Partial<GameAssetMap>;
  children: ReactNode;
}) {
  return <AssetsContext.Provider value={assets}>{children}</AssetsContext.Provider>;
}

// ---- resolution ------------------------------------------------------------

/** `url("x")` / `url(x)` / bare path → the URL, or null for none/empty. */
export function parseCssUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v || v === 'none' || v === 'initial') return null;
  const m = /^url\(\s*(['"]?)(.*?)\1\s*\)$/i.exec(v);
  if (m) return m[2] || null;
  return /^['"]?[^'"()\s]+['"]?$/.test(v) ? v.replace(/^['"]|['"]$/g, '') : null;
}

/**
 * Resolves a slot to an asset, or `null` when there is none. Order:
 * 1. `GameAssetsProvider`  2. the active skin's registered assets
 * 3. the `--g-asset-<slot>` CSS variable (an image URL)
 */
export function useGameAsset(slot: GameAssetSlot): GameAssetValue | null {
  const provided = useContext(AssetsContext);
  const root = useContext(SkinRootContext);
  const skin = useGameSkin();

  // re-render when a skin registers late
  useSyncExternalStore(
    subscribeRegistry,
    () => registry.size,
    () => 0,
  );

  const readCss = useCallback(() => {
    if (typeof document === 'undefined') return '';
    return getComputedStyle(root ?? document.documentElement)
      .getPropertyValue(`--g-asset-${slot}`)
      .trim();
  }, [root, slot]);
  const cssRaw = useSyncExternalStore(subscribeGameSkin, readCss, () => '');

  const fromProvider = provided?.[slot];
  if (fromProvider != null) return fromProvider;
  const fromSkin = skin ? registry.get(skin)?.assets?.[slot] : undefined;
  if (fromSkin != null) return fromSkin;
  return parseCssUrl(cssRaw);
}

/** Resolves a slot to an image URL only (for canvas drawing), else null. */
export function useGameAssetUrl(slot: GameAssetSlot): string | null {
  const a = useGameAsset(slot);
  return typeof a === 'string' ? a : null;
}

// ---- component -------------------------------------------------------------

export interface GameAssetProps {
  slot: GameAssetSlot;
  /** The built-in design, rendered when the slot has no asset. */
  fallback: ReactNode;
  /** Applied to the image / forwarded to a component asset. */
  className?: string;
  style?: CSSProperties;
  /** Extra data for component assets. */
  data?: Record<string, unknown>;
  /** How an image URL fills its box (default `contain`). */
  fit?: 'contain' | 'cover' | 'fill';
  alt?: string;
}

/** Renders the slot's asset, or `fallback` (the default CSS/SVG design). */
export function GameAsset({
  slot,
  fallback,
  className,
  style,
  data,
  fit = 'contain',
  alt = '',
}: GameAssetProps) {
  const asset = useGameAsset(slot);
  if (asset == null) return <>{fallback}</>;

  if (typeof asset === 'string') {
    return (
      <img
        src={asset}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        draggable={false}
        data-g-asset={slot}
        className={cn(
          'pointer-events-none select-none',
          fit === 'contain' && 'object-contain',
          fit === 'cover' && 'object-cover',
          fit === 'fill' && 'object-fill',
          className,
        )}
        style={style}
      />
    );
  }
  if (isValidElement(asset)) {
    return cloneElement(asset as ReactElement<{ className?: string; style?: CSSProperties }>, {
      className: cn((asset.props as { className?: string }).className, className),
      style: { ...(asset.props as { style?: CSSProperties }).style, ...style },
    });
  }
  const Comp = asset as ComponentType<GameAssetRenderProps>;
  return <Comp slot={slot} className={className} style={style} data={data} />;
}

export { getGameSkin };
