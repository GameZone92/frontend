# Limbo

Set a target multiplier — the roll must clear it to win.

## How it plays

Player picks a target multiplier (1.01× – 1000×). A random multiplier is rolled from a heavy-tailed distribution. Win if `rolled ≥ target`. Payout = `bet × target`.

## Math

- **House edge**: 4%
- Win chance: `0.96 / target`
- Heavy-tailed roll distribution — small targets hit often, large ones rarely

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `LimboContent.tsx` | Grid layout |
| `components/` | Board (rolling number), Panel, Stats, History, Thumbnail |
| `store/limboStore.ts` | Round state, roll generation with wobble animation |
| `utils/limbo.ts` | Target multiplier roll + win probability math |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { limboGame } from './limbo';
export const games = [limboGame /* ... */];
```

## Skin hooks

Limbo is skinnable (see `core/skins/SKINNING.md`). Hooks are listed in `theme.ts` as `LIMBO_SKIN_HOOKS`; the materials live in `skin.css` and follow the shared dials (`--g-edge-scale`, `--g-shadow`, `--g-gloss`, `--g-light`, `--g-glow`) and textures (`--g-tex-surface`, `--g-tex-tile`).

| Asset slot | Meaning |
|---|---|
| `limbo-orb` | Replaces the whole orb (bezel, groove, dome). Square, fills the orb box (about 264 px); the multiplier text stays on top. `data: { tone, color }` |
| `limbo-marker` | Marker that lands on the gauge after a roll. Square, about 20 px, centred. `data: { color }` |
| `limbo-handle` | Target grip on the gauge. Vertical, about 20 x 36 px, centred. `data: { pct }` |

| Token | Meaning |
|---|---|
| `--g-limbo-handle` | Base colour of the handle |
| `--g-limbo-handle-hi` / `--g-limbo-handle-lo` | Top / bottom handle gradient colours (only with gloss > 0) |
| `--g-limbo-handle-grip` | Colour of the grip lines |
| `--g-limbo-marker` | Colour of the result ball on the gauge (silver: a mix of `--g-fg` and `--g-muted`) |
