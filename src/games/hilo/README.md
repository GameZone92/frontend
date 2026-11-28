# Hi-Lo

Guess whether the next card is higher or lower — compound or cash out.

## How it plays

A starting card is shown. Player calls **Higher** (next rank ≥ current) or **Lower** (next rank ≤ current). Ties favour the chosen side. Correct call → multiplier compounds, new card becomes current. Wrong call → bust. Cash out any time after one correct call. **Skip Card** is a free re-roll.

## Math

- **House edge**: 4% per pick
- Per-step multiplier: `0.96 / winChance` for the chosen side
- Sidebar shows a horizontal "run trail" of recent cards

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `HiloContent.tsx` | Grid layout |
| `components/` | Board (card flip), Panel, Stats, RunTrail, History, Thumbnail |
| `store/hiloStore.ts` | Round state, card draws, skip mechanic |
| `utils/hilo.ts` | Card ranks, payout math, deck shuffle |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { hiloGame } from './hilo';
export const games = [hiloGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `HILO_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `hilo-deck` | 11:16 (e.g. 440x640) | the stacked deck beside the hero card |
| `hilo-higher`, `hilo-lower` | square (e.g. 96x96) | icon on the pick tiles; data `{ side }` |
| `hilo-skip` | square (e.g. 64x64) | icon on the Skip tile |
| `card-back` | 5:7 (e.g. 500x700) | whole card back; shadow and gloss stay |
| `card-suit-spades\|hearts\|diamonds\|clubs` | square | glyph for indices, pips and the centre suit; data `{ suit, size }` |
| `card-court-J\|Q\|K` | ~1:2 (e.g. 300x600) | fills the framed panel of a court card; data `{ suit, size, rank }` |
| `card-face-<rank>-<suit>` | 5:7 | optional full-face override, checked first (e.g. `card-face-K-spades`) |

Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-edge --g-card-font --g-card-back-shade`, textures `--g-tex-card-face --g-tex-card-back --g-tex-felt`, `--g-flip-mode` (`flip` | `fade`), `--g-tilt` (card fan / ghost slots), plus the shared dials. No game-specific tokens.
