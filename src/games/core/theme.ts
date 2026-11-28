import { createContext, useContext, type CSSProperties } from 'react';

/** A `--g-*` design token name (see `styles/games.css`). */
export type GameTokenName = `--g-${string}`;

/**
 * Per-game theme. Every key is a `--g-*` token applied on the game's frame root
 * (and on dialogs the game opens), overriding the defaults from games.css.
 *
 * `--g-accent` is special: it is the game's own accent *default*. A skin (or the
 * host) can still override it everywhere with `--g-accent-override`.
 *
 * @example { '--g-accent': 'oklch(0.83 0.18 151)', '--g-stage': '#0b1a12' }
 */
export type GameTheme = Partial<Record<GameTokenName, string>>;

export function themeStyle(theme?: GameTheme): CSSProperties | undefined {
  if (!theme) return undefined;
  const { '--g-accent': accent, ...rest } = theme;
  return (accent ? { ...rest, '--g-accent-game': accent } : rest) as CSSProperties;
}

/** Theme of the nearest frame, so portalled dialogs keep the game's tokens. */
export const GameThemeContext = createContext<GameTheme | undefined>(undefined);

export function useGameTheme(): GameTheme | undefined {
  return useContext(GameThemeContext);
}
