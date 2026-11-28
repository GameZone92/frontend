import type { SymbolId } from '../engine';

/** CSS hook for each symbol's own win animation (see skin.css). */
export const SYMBOL_ANIMATION: Record<SymbolId, string> = {
  RED_SAMURAI: 'ss-anim-samurai is-red',
  BLUE_SAMURAI: 'ss-anim-samurai is-blue',
  KATANA: 'ss-anim-katana',
  DRAGON: 'ss-anim-dragon',
  MASK: 'ss-anim-mask',
  A: 'ss-anim-letter',
  K: 'ss-anim-letter',
  Q: 'ss-anim-letter',
  J: 'ss-anim-letter',
  TEN: 'ss-anim-letter',
  WILD: 'ss-anim-wild',
  SCATTER: 'ss-anim-scatter',
};
