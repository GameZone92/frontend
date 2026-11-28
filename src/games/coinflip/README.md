# Coin Flip

Call heads or tails — every correct call compounds at 1.92× until you bust or cash out.

## How it plays

Pure 50/50 each flip. Correct call → multiplier compounds at 1.92× per flip. Wrong call → bust, lose the running stake. Cash out any time after one correct call. Uses CSS 3D-flip animation (heads = crown glyph, tails = star).

## Math

- **House edge**: 4% per flip
- Step multiplier: `(1 - 0.04) / 0.5 = 1.92×`
- After N correct flips: `≈ 1.92^N`

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `CoinflipContent.tsx` | Grid layout |
| `components/` | Board (3D coin), Panel, Stats, History, Thumbnail |
| `store/coinflipStore.ts` | Round state, flip resolution + streak |
| `utils/coinflip.ts` | Flip math, streak multiplier formula |
| `hooks/useSound.ts` | Flip + cash-out sound |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { coinflipGame } from './coinflip';
export const games = [coinflipGame /* ... */];
```

## Skin hooks

Skins (see `core/skins/SKINNING.md`) can restyle the game with variables and art; the exact list is exported as `COINFLIP_SKIN_HOOKS` from `theme.ts`.

**Asset slots**

| Slot | Art |
|---|---|
| `coin-heads`, `coin-tails` | Square coin-face art, upright, centred, ~82% of the coin (also the streak mini-coins). Component assets get `data: { size }`. Replaces the emblem, rings and label; the metal rim stays. |
| `coinflip-call-heads`, `coinflip-call-tails` | Icon of the call pads, drawn at 16 x 16 px (inline SVG may use `currentColor`). |

**Tokens**

| Variable | Meaning |
|---|---|
| `--g-coinflip-win` / `--g-coinflip-loss` | Tint over the coin after a correct call / a bust (default `--g-success` / `--g-danger`) |
| `--g-coinflip-ink` / `--g-coinflip-emblem` | Ring + label and crown / star colours of the default face |
| `--g-coinflip-emboss-hi` / `--g-coinflip-emboss-lo` | Light and dark edge of the embossed emblem |

The flip honours `--g-depth-scale` (0 = a plain 2D flip, no hop, no thickness) and `--g-shadow` (ground shadow). The ground shadow is `g-deco` (hidden by `--g-deco-display: none`).
