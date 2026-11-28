/**
 * Built-in skins. Importing this file loads their CSS (inert until a skin is
 * chosen) and registers their art. With no skin the games are flat (the
 * defaults in `styles/depth.css`). Choose one with
 *
 *   setGameSkin('depth')                // every game on the page (the 3D look)
 *   <GameFrame skin="cartoon" … />      // one game
 *   <html data-g-skin="cartoon">        // static
 *
 * Add a skin: copy `_template.css`, import it here (and register any art).
 * `depth.css` must stay first: the skins built on the 3D look share its base
 * and override it at equal specificity by loading later.
 */
import './depth.css';
import './depth.assets';
import './flat.css';
import './cartoon.css';
import './cartoon.assets';
import './platform.css';
import './stake.css';
import './shuffle.css';
import './shuffle.assets';

export const BUILT_IN_SKINS = ['flat', 'depth', 'cartoon', 'platform', 'stake', 'shuffle'] as const;
export type BuiltInSkin = (typeof BUILT_IN_SKINS)[number];
