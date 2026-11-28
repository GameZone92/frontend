# Tower

Climb row by row — every safe tile compounds, one mine ends the run.

## How it plays

9-row vertical tower. Each row hides 1+ mines among the tiles. Pick a safe tile → clear the row, compound the multiplier. Hit a mine → bust. Cash out any time after one cleared row. **5-row viewport** with transform-based auto-scroll once player advances past the initial window.

## Math

- **House edge**: 4%
- 4 difficulty presets:
  - **Easy** — 4 tiles · 1 mine · 1.28x / row
  - **Medium** — 3 tiles · 1 mine · 1.44x / row
  - **Hard** — 2 tiles · 1 mine · 1.92x / row
  - **Master** — 3 tiles · 2 mines · 2.88x / row

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `TowerContent.tsx` | Grid layout |
| `components/` | Board (vertical climb + viewport), Panel, Stats, History, Thumbnail |
| `store/towerStore.ts` | Round state, row clears, auto-scroll trigger |
| `utils/tower.ts` | Per-difficulty multiplier curves |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { towerGame } from './tower';
export const games = [towerGame /* ... */];
```

## Skin hooks

Skins (`core/skins/SKINNING.md`) re-theme the game with variables and art slots; nothing else in the game changes.

| Asset slot | Meaning (art convention) |
|---|---|
| `gem` | safe picked tile (shared, square) |
| `bomb` | fallback for `tower-trap` (shared) |
| `tower-trap` | what hides in a bust tile, square; `data: { lit, faded }` |
| `tower-step-hidden` | art on an unrevealed tile, fills the tile; `data: { active }` |
| `tower-multiplier-pill` | background behind a row multiplier, stretched to the pill (use `preserveAspectRatio="none"`); `data: { active, cleared, multiplier, row }` |

| Token | Meaning (default) |
|---|---|
| `--g-tower-safe` | tint of cleared tiles and multipliers (`--g-success`) |
| `--g-tower-danger` | tint and shockwave of a bust tile (`--g-danger`) |
| `--g-tower-active` | highlight of the row being climbed (`--g-accent`) |
| `--g-tower-tray-bg` | background of the tower plate (dark gradient) |

The same lists are exported as `TOWER_SKIN_HOOKS` from `theme.ts`. `skin.css` holds the tilted plate (`--g-tilt`, `--g-perspective`), the active row and the top fade (hidden with `--g-deco-display: none`).
