# Double

Pick a colour — the carousel spins and lands on one tile.

## How it plays

CS:GO/Bloxflip-style horizontal carousel of 15 numbered tiles. Player picks colour (Red / Green / Black) before the spin. The strip scrolls past a pointer and lands on one tile uniformly at random. Match the landed tile's colour → win that colour's payout.

## Math

- **Tile layout** (15 total):
  - 1–7 → Red
  - 8–14 → Black
  - 0 → Green (single tile)
- Each tile equally likely (1/15)
- **Payouts**:
  - Red — 2×
  - Black — 2×
  - Green — 14×
- **House edge**: ≈ 6.67% on every colour (standard CS:GO Double edge)

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `DoubleContent.tsx` | Grid layout |
| `components/` | Board (carousel + pointer), DoubleTile, Panel, Stats, History, Thumbnail |
| `store/doubleStore.ts` | Round state, spin animation timing |
| `utils/double.ts` | Tile sequence, colour math |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { doubleGame } from './double';
export const games = [doubleGame /* ... */];
```

## Skin hooks

The exact list is exported as `DOUBLE_SKIN_HOOKS` from `theme.ts`.

**Asset slots**

| Slot | Art |
|---|---|
| `double-tile-red`, `double-tile-black`, `double-tile-green` | Square face art (80 x 80 px), a background layer under the number / gem. Component assets get `data: { number, size }`. |
| `double-pointer` | Pointer above / below the centre line, 12 x 10 px, pointing down (the bottom one is rotated 180deg; `data: { flip }`). |

**Tokens**

| Variable | Meaning |
|---|---|
| `--g-double-red` / `--g-double-black` / `--g-double-green` | Tile and pick-button colours |
| `--g-double-red-fg` / `-black-fg` / `-green-fg` | Number and label colour on those tiles |
| `--g-perspective`, `--g-tilt` | Carousel track perspective and `rotateX(16deg * tilt)` (`none` / 0 = a flat strip) |

The window, bezel and glass sheen follow `--g-shadow`, `--g-edge-scale`, `--g-light`, `--g-gloss` and the outline dials.
