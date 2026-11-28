# Scratch Cards

Buy a card, scratch nine foil panels — match three symbols to win up to 250×.

## How it plays

Set card price → **Buy card** (bet locked). 3×3 foil-covered grid revealed by tapping each panel (or **Reveal all** for one-tap). Get 3+ matching symbols → win that symbol's multiplier. No three-of-a-kind → bet lost.

## Math

- **House edge**: 4% — about 35% of cards pay something
- **Symbol payouts** (when 3+ matched):
  - Cherry — 1.92×
  - Lemon — 3×
  - Bell — 5×
  - Star — 10×
  - Gem — 25×
  - Crown — 50×
  - Diamond — 250×
- If two symbols both match 3+ times, the higher multiplier wins

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `ScratchContent.tsx` | Grid layout |
| `components/` | Board (3×3 foil grid), ScratchSymbolIcon, Panel, Stats, History, Thumbnail |
| `store/scratchStore.ts` | Card generation + reveal state |
| `utils/scratch.ts` | Symbol pool, win probability + card construction |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { scratchGame } from './scratch';
export const games = [scratchGame /* ... */];
```

## Skin hooks

The exact list is exported as `SCRATCH_SKIN_HOOKS` from `theme.ts`.

**Asset slots**

| Slot | Art |
|---|---|
| `scratch-card` | Card frame art, stretched over the whole card (about 400 x 480 px), under the header and grid |
| `scratch-foil` | Foil cover of one panel (square, ~110 px, `cover`); the `?` stays on top |
| `scratch-symbol-<id>` | One per symbol id (`cherry lemon bell star gem crown diamond`), square, ~44 px; component assets get `data: { id }`. Used on the card and in the history |

**Tokens**

| Variable | Meaning |
|---|---|
| `--g-tex-foil` (+ `-size`) | Texture layer over the metal gradient of the foil |
| `--g-scratch-foil`, `-foil-hi`, `-foil-lo`, `-foil-ink` | Foil metal ramp (flattened by `--g-gloss: 0`) and the `?` colour |
| `--g-scratch-cell`, `--g-scratch-paper`, `--g-scratch-ink` | Unscratched panel, revealed panel and multiplier text colours |
| `--g-scratch-symbol-shade` | Share of the symbol tone kept when darkened for the paper (default `55%`) |
| `--g-scratch-paper-dim` | Darkening of a revealed panel (default `0.1`; replaces `--g-sunk-dim` there) |
| `--g-scratch-symbol-filter` | Filter on symbol art (`none` shows art untouched) |

The card is a tinted slab (`--g-accent`, thickness `--g-edge-scale`); `Tilt3D` honours `--g-parallax`.
