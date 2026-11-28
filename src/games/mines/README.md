# Mines

Reveal safe tiles, dodge the bombs — cash out anytime.

## How it plays

5×5 grid with N hidden mines (1–24, player picks). Each safe tile revealed compounds the multiplier. Hit a mine → bet lost. Cash out any time after one safe reveal. **Auto-pick** reveals N random tiles in sequence.

## Math

- **House edge**: 7.5%
- More mines → bigger multipliers but lower survival chance per pick
- Multipliers computed as `(1 - HOUSE_EDGE) × C(safeTiles, picks) / C(totalTiles - picks, safeTiles - picks)`

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `MinesContent.tsx` | Top-level grid layout |
| `components/` | Board, Panel, Stats, History, ResultModal, Thumbnail |
| `store/minesStore.ts` | Round state, tile reveal, cash-out |
| `utils/mines.ts` | Multiplier curve, mine placement |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
// src/games/installedGames.ts
import { minesGame } from './mines';
export const games = [minesGame /* ... */];
```

## Skin hooks

Skins (`core/skins/SKINNING.md`) re-theme the game with variables and art slots; nothing else in the game changes.

| Asset slot | Meaning (art convention) |
|---|---|
| `gem` | revealed safe tile (shared, square) |
| `bomb` | revealed mine (shared, square) |
| `mines-tile-hidden` | art on the unrevealed tile face, square, centred; `data: { index, row, col }` |
| `mines-shockwave` | ring expanding from the detonated tile, square, fills the tile |

| Token | Meaning (default) |
|---|---|
| `--g-mines-safe` | tint of a revealed safe tile (`--g-success`) |
| `--g-mines-danger` | tint, shockwave and label of mines (`--g-danger`) |
| `--g-mines-glow` | halo around a revealed, not detonated mine (translucent red) |
| `--g-mines-tray-bg` | background of the board plate (dark gradient) |
| `--g-mines-perspective` | depth of the tile flip (`600px`) |
| `--g-flip-mode` | shared: `flip` rotates tiles in 3D, `fade` cross-fades them |

The same lists are exported as `MINES_SKIN_HOOKS` from `theme.ts`. `skin.css` holds the board plate and stat strip, driven by the shared dials (`--g-shadow`, `--g-edge-scale`, `--g-radius-scale`, `--g-plate-*`, `--g-tex-surface`).
