import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from 'react';

/**
 * Skin switch. A skin is a set of CSS variables scoped by one attribute:
 *
 *   <html data-g-skin="flat">            → every game on the page
 *   <GameFrame skin="cartoon" … />       → one game (or `setGameSkin('cartoon', el)`)
 *
 * With no attribute the default flat look from `styles/depth.css` is used; the 3D look is the `depth` skin.
 * Skins live in `core/skins/<name>.css`; see `core/skins/SKINNING.md`.
 */
export const GAME_SKIN_ATTR = 'data-g-skin';
const SKIN_EVENT = 'g:skin-change';

/** Sets (or clears, with `null`) the skin on `el` (default: the whole document). */
export function setGameSkin(
  name: string | null,
  el: Element = document.documentElement,
): void {
  if (name) el.setAttribute(GAME_SKIN_ATTR, name);
  else el.removeAttribute(GAME_SKIN_ATTR);
  window.dispatchEvent(new Event(SKIN_EVENT));
}

/**
 * Tells mounted games to re-read skin variables. Call it after changing
 * something that is not the skin attribute (e.g. toggling a dark-mode class
 * that your skin CSS keys off).
 */
export function refreshGameSkin(): void {
  window.dispatchEvent(new Event(SKIN_EVENT));
}

/** Name of the skin in effect at `el` (nearest ancestor attribute), or '' for the default. */
export function getGameSkin(el?: Element | null): string {
  if (typeof document === 'undefined') return '';
  const host = (el ?? document.documentElement).closest(`[${GAME_SKIN_ATTR}]`);
  return host?.getAttribute(GAME_SKIN_ATTR) ?? '';
}

/** Subscribes to skin attribute changes anywhere in the document. */
export function subscribeGameSkin(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(SKIN_EVENT, cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [GAME_SKIN_ATTR],
    subtree: true,
  });
  return () => {
    window.removeEventListener(SKIN_EVENT, cb);
    mo.disconnect();
  };
}

/** Id of the game being rendered (so shared parts can offer per-game asset slots). */
export const GameIdContext = createContext<string>('');

/** The game frame (or dialog) root that skin variables and assets are read from. */
export const SkinRootContext = createContext<HTMLElement | null>(null);

/** Name of the active skin ('' = default). Re-renders when it changes. */
export function useGameSkin(): string {
  const root = useContext(SkinRootContext);
  const get = useCallback(() => getGameSkin(root), [root]);
  return useSyncExternalStore(subscribeGameSkin, get, () => '');
}

/** Reads one CSS custom property (trimmed; '' when unset). */
function readVar(root: HTMLElement | null, name: string): string {
  if (typeof document === 'undefined') return '';
  return getComputedStyle(root ?? document.documentElement)
    .getPropertyValue(name)
    .trim();
}

/**
 * Reads a skin variable from JS (for things CSS cannot express: SVG/canvas
 * drawing, structural switches such as `--g-die-mode`). Updates on skin change.
 * Returns `fallback` when the variable is unset.
 */
export function useSkinVar(name: string, fallback = ''): string {
  const root = useContext(SkinRootContext);
  const get = useCallback(() => readVar(root, name), [root, name]);
  const value = useSyncExternalStore(subscribeGameSkin, get, () => '');
  return value || fallback;
}

/** Numeric skin variable (e.g. `--g-edge-scale`). */
export function useSkinNumber(name: string, fallback: number): number {
  const raw = useSkinVar(name);
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Reads several variables at once (canvas games). The returned object is only
 * replaced when a value actually changes, so it is safe in effect deps.
 */
export function useSkinVars<K extends string>(
  names: readonly K[],
  fallbacks: Partial<Record<K, string>> = {},
): Record<K, string> {
  const root = useContext(SkinRootContext);
  const key = names.join('|');
  const get = useCallback(
    () => names.map((n) => readVar(root, n)).join('\u0001'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [root, key],
  );
  const joined = useSyncExternalStore(subscribeGameSkin, get, () => '');
  const parts = joined.split('\u0001');
  const out = {} as Record<K, string>;
  names.forEach((n, i) => {
    out[n] = parts[i] || fallbacks[n] || '';
  });
  return out;
}
