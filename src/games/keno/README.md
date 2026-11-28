# Keno

Pick numbers, watch 10 drop, get paid by hits.

## How it plays

Player picks 1–10 numbers from a 40-number grid (8×5). Sets risk profile (Low / Medium / High). On Draw, 10 numbers drawn at random. Payout depends on how many picks hit AND the risk profile. Multiplier ladder strip shown below the grid for transparency.

## Math

- **House edge**: 4% baked into per-risk paytables
- **Low** — small frequent wins, gentler distribution
- **Medium** — balanced payout curve
- **High** — rare jackpots, hits below the threshold pay nothing

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `KenoContent.tsx` | Grid layout |
| `components/` | Board (40-number grid + paytable ladder), Panel, Stats, History, Thumbnail |
| `store/kenoStore.ts` | Round state, draw sequencing |
| `utils/keno.ts` | Per-risk paytables, hit-count probabilities |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { kenoGame } from './keno';
export const games = [kenoGame /* ... */];
```

## Skin hooks

Skins (`core/skins/SKINNING.md`) re-theme the game with variables and art slots; nothing else in the game changes.

| Asset slot | Meaning (art convention) |
|---|---|
| `gem` | fallback for `keno-hit` (shared, square) |
| `keno-ball` | marker on a drawn number: square art filling the cell, the number is drawn on top; `data: { number }` |
| `keno-hit` | marker on a matched pick, square art ~52% of the cell, number below; `data: { number }` |
| `keno-miss-mark` | mark over a pick that was not drawn, square art ~64% of the cell; `data: { number }` |

| Token | Meaning (default) |
|---|---|
| `--g-keno-hit` | tint and landing ring of a hit (`--g-success`) |
| `--g-keno-drawn` | dot on a drawn number (`--g-info`) |
| `--g-keno-miss` | slash on a missed pick (`--g-danger`) |
| `--g-keno-tray-bg` | background of the board plate (dark gradient) |

The same lists are exported as `KENO_SKIN_HOOKS` from `theme.ts`. `skin.css` holds the board plate and the active paytable tile, driven by the shared dials.
