import { useContext, useEffect, useState } from 'react';
import { SkinRootContext } from '../skin';

/** Frame width below which the stage is phone-sized; matches `frame-max-sm:`. */
const COMPACT_BELOW = 592;

/**
 * True while the game frame is phone-width (the `frame-max-sm:` range). Follows
 * the frame, not the viewport, since the docked chat can narrow it on desktop.
 * For sizes a game has to compute in JS (3D coin / die size, hop height …);
 * anything that is plain CSS should use the `frame-max-sm:` / `frame-sm:`
 * variants instead.
 */
export function useCompactStage(): boolean {
  const root = useContext(SkinRootContext);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (!root) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setCompact(entry.contentRect.width < COMPACT_BELOW);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [root]);

  return compact;
}
