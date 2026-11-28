# Skinning the games

A **skin** changes the whole look of every game (3D → minimal 2D → cartoon with
textures and character art) **without touching game code**. The games stay
portable: skins live in `core/skins/`, and everything falls back to the built-in
design when a variable or asset is not provided.

```
<html data-g-skin="flat">         every game on the page
<GameFrame skin="cartoon" …>      one game
setGameSkin('cartoon')            switch at runtime (setGameSkin(null) = default)
```

No attribute = the default flat (minimal 2D) look; the 3D look is the `depth` skin. A skin is **only variables**
(`core/skins/<name>.css`) plus, optionally, **art** (`registerGameSkin()`).

Built-in skins: `depth` (the 3D look), `flat` (minimal 2D, same as the default), `cartoon` (outlines, textures, own art) and
`platform` (the 3D look painted only with the platform design-system tokens from
`src/index.css`; no art, only variables) and `stake` (the flat, hard-lipped style of
the Stake Originals, also in platform tokens only) and `shuffle` (the flat Shuffle
Originals look on the board only, with its own Limbo box and Wheel pin art; the
outer panels are untouched). Try any of them with `?skin=<name>`.

## Three layers, from easiest to most powerful

1. **Variables** (CSS): palette, dials (edge, shadow, gloss, glow, tilt), outlines,
   fonts, radii, textures. Every material in `core/styles/depth.css` is driven by them.
2. **Asset slots**: any piece of art can be replaced by an image URL, a React element
   or a component. No asset = the built-in CSS/SVG design is used.
3. **JS bridge** (`useSkinVar`, `useSkinVars`): for things CSS cannot express (canvas
   drawing, SVG gradients, structural switches such as die cube ↔ flat face).

## 1. Variables

Copy `_template.css`, keep only what you change. Defaults live in
`core/styles/games.css` (tokens, type scale) and `core/styles/depth.css` (depth).

| Group | Variables |
| --- | --- |
| Palette | `--g-bg --g-stage --g-surface --g-surface-2 --g-surface-3 --g-input --g-border --g-fg --g-muted --g-primary --g-primary-hover --g-primary-fg --g-success --g-danger --g-gold --g-info --g-violet --g-pink` (+ `-fg` variants). Default to the host's tokens. |
| Accent | each game has its own (`theme.ts`); `--g-accent-override` forces one everywhere |
| Type | `--g-font-heading --g-font-body`, scale `--g-text-2xs … 9xl` and `--g-lh-*` (follow the host's `--text-*` when present, else fixed values) |
| Geometry | `--g-radius --g-radius-lg --g-radius-scale --g-controls-width --g-frame-max --g-z-modal` |
| Dials (0 = off) | `--g-edge-scale --g-depth-scale --g-shadow --g-gloss --g-light --g-glow --g-tilt --g-perspective --g-hover-lift` |
| Tile material | `--g-tile-hi --g-tile-lo --g-tile-edge-mix --g-sunk-dim` |
| Ink | `--g-outline-w --g-outline-w-sm --g-outline-c --g-text-stroke-w --g-text-stroke-c --g-extrude-shadow --g-plate-w --g-plate-c --g-plate-shadow --g-btn-shadow --g-glass-bg --g-glass-border --g-glass-blur --g-modal-shadow --g-scrim-bg --g-scrim-blur` |
| Scene | `--g-bd-opacity --g-bd-grid --g-deco-display` |
| Structure (JS) | `--g-die-mode (cube\|flat) --g-coin-slices --g-flip-mode (flip\|fade) --g-parallax --g-finish (glossy\|flat)` |
| Textures | `--g-tex-stage[-size/-opacity] --g-tex-surface[-size] --g-tex-tile[-size] --g-tex-button --g-tex-chip --g-tex-card-back --g-tex-card-face --g-tex-felt --g-tex-foil` |
| Board scope | the stage root has the class `g-stage`, so `[data-g-skin='x'] .g-stage { --g-success: … }` recolours the board only and leaves the controls and panels alone (see `platform.css`) |
| Art neutrals | `--g-scene-hi --g-scene-mid --g-scene-lo` (stage scenes) `--g-chip-stripe --g-die --g-pip-hi --g-pip-lo --g-bomb-hi --g-bomb --g-bomb-lo --g-bomb-cap --g-bomb-fuse --g-card-back-shade`. Unset by default (each use falls back to the built-in colour). |
| Image assets | `--g-asset-<slot>: url(…)` (see below) |

**Texture / asset URLs:** use absolute or root-relative URLs, or `data:` URIs. A
relative `url()` inside a custom property resolves against the stylesheet that
*uses* the variable (`core/styles/*.css`), not against the skin file. For
bundler-resolved imports use `registerGameSkin()` (layer 2).

Each game adds its own tokens as `--g-<game>-*` (documented in its README). `--g-hint-bg` / `--g-hint-px` put a plate behind stage hint text.

## 2. Asset slots

Every swappable element is rendered through `<GameAsset slot="…" fallback={…}>`.
Resolution order: `<GameAssetsProvider>` (host) → the active skin's registered assets
→ `--g-asset-<slot>` CSS variable → **the built-in design**.

```tsx
// art as a React component (gets { slot, className, style, data }), element or URL
registerGameSkin('pirate', {
  assets: { gem: PirateGem, bomb: '/art/bomb.png', 'card-back': <img src="/art/back.png" /> },
});
// host-level override that wins over any skin
<GameAssetsProvider assets={{ 'game-logo': '/logo.svg' }}>…</GameAssetsProvider>
```

Shared slots: `gem bomb chip game-logo game-logo-<gameId> card-back card-face-<rank>-<suit> card-suit-{spades,hearts,diamonds,clubs} card-court-{J,Q,K}`.
Each game lists its own slots (with the orientation / size convention of the art) and tokens in
its README under **Skin hooks** (`<game>/README.md`) and exports them as `<GAME>_SKIN_HOOKS` from
`<game>/theme.ts`, e.g. dice `dice-handle die-face-1..6`,
wheel `wheel-rim wheel-hub wheel-pointer wheel-face`, coinflip `coin-heads coin-tails`, plinko `plinko-ball plinko-peg`,
scratch `scratch-foil scratch-symbol-<id>`, mines `mines-tile-hidden`, keno `keno-ball keno-hit`.

Writing a slot into game code:

```tsx
<GameAsset slot="gem" data={{ tone: 'success' }} className="size-full" fallback={<DefaultGem />} />
```

## 3. JS bridge

```ts
const flat = useSkinVar('--g-finish', 'glossy') === 'flat';   // SVG/canvas: skip gradients
const { '--g-plinko-ball': ball } = useSkinVars(['--g-plinko-ball'], { '--g-plinko-ball': '#fff' });
const url = useGameAssetUrl('plinko-ball');                     // canvas: draw an image
```

These re-render when the skin changes and read from the game's frame root, so per-game
theme variables are honoured.

## Rules for game code (so skins keep working)

1. **Colours:** `--g-*` tokens or `color-mix()` of them. No hex/rgb except inside
   illustration art, and even there prefer tokens.
2. **Depth:** use the material classes in `depth.css` (`g-tile3d g-elev-1/2/3 g-recess
   g-recess-deep g-slab g-sheen g-drop g-halo g-glass g-plate g-btn g-deco g-persp`)
   or `Tile3D/Orb3D/Chip3D/Coin3D/Die3D`. A hand-written shadow must multiply by the dial:
   `calc(6px * var(--g-edge-scale))`, `oklch(0 0 0 / calc(.4 * var(--g-shadow)))`.
   Never use Tailwind `shadow-[…]` / `bg-[linear-gradient(…)]` for depth.
3. **Perspective / tilt:** `perspective: var(--g-perspective)`;
   `rotateX(calc(18deg * var(--g-tilt)))`.
4. **Decorative 3D only** (floor lights, ground shadows): put `g-deco` on it.
5. **Art:** every drawn element a theme might replace (gems, bombs, coin faces,
   pointers, hubs, card backs, symbols, balls, pegs …) goes through `<GameAsset>` with the
   current drawing as `fallback`. For canvas, use `useGameAssetUrl` and fall back to the
   current drawing.
6. **SVG/canvas gradients & highlights:** honour `--g-finish: flat` (solid fills).
7. **Type sizes:** `text-(length:--g-text-xs)` + the line-height companion; never the bare `text-xs`.
8. **Textures:** apply `var(--g-tex-*, none)` as an extra background layer; never rely on one.
9. **Default must not change:** with no skin set, the look is the flat default, and with `depth` the 3D look, exactly as before.
   Flat defaults live in `:where(:root)` (styles/depth.css); 3D values live in `skins/depth.css` or as `var(--x, 3D value)` fallbacks (reset with `initial` by the depth skin).
10. **Portability:** only relative imports from `core/` and the game's own folder.

## Authoring checklist for a new skin

- [ ] copy `_template.css` → `<name>.css`; import it in `skins/index.ts`
- [ ] palette, fonts, radius
- [ ] dials (`--g-edge-scale`, `--g-shadow`, `--g-gloss`, `--g-glow`, `--g-tilt`, `--g-perspective`)
- [ ] structure switches (`--g-die-mode`, `--g-finish`, `--g-bd-opacity`, `--g-deco-display`)
- [ ] textures (`--g-tex-*`)
- [ ] art: `registerGameSkin('<name>', { assets })` for the slots you want
- [ ] open each game in the skin; anything still looking default is a missing hook: add it
