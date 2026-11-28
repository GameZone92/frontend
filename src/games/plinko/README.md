# Plinko

Drop a ball through a peg triangle — bounces randomly into a multiplier slot. Up to 1000×.

## How it plays

Triangular peg grid (rows 8–16, player-configurable). Drop a ball from the top → it falls under gravity, bouncing off pegs with 50/50 left/right randomness. Whichever slot it lands in pays `bet × that slot's multiplier`. Multiple balls can be in flight at once.

## Math

- **Custom physics engine** (no library) — gravity + circle-circle collision + restitution + jitter
- **House edge** (varies by risk):
  - **Low** — ~1%
  - **Medium** — ~3%
  - **High** — ~5%
- Slot distribution follows a **binomial spread** — edge slots are rare, centre is most common
- Top multipliers reach **1000×** on the High/16-rows table

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `PlinkoContent.tsx` | Grid layout |
| `components/` | Board (canvas-rendered peg grid + animated ball), Panel, Stats, History, Thumbnail |
| `store/plinkoStore.ts` | Drop queue, settle pipeline |
| `utils/plinko.ts` | Per-risk × row-count multiplier tables |
| `utils/physics.ts` | Gravity, peg collision, slanted-wall containment |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { plinkoGame } from './plinko';
export const games = [plinkoGame /* ... */];
```

## Skin hooks

The board is a canvas. It reads its colours from CSS variables (the defaults are `PLINKO_COLORS` in `theme.ts`) and redraws when the skin changes. The exact list is exported as `PLINKO_SKIN_HOOKS`.

**Asset slots** (image URLs only: canvas)

| Slot | Art |
|---|---|
| `plinko-ball` | Square image, ball centred, drawn at 2 x the ball radius instead of the shaded sphere |
| `plinko-peg` | Square image, drawn at 2 x the peg radius for every peg |
| `plinko-bucket` | Image stretched over each multiplier bucket; the label is drawn on top |

**Tokens**

| Variable | Meaning |
|---|---|
| `--g-plinko-board`, `-board-bottom` | Board gradient (flat finish: the first colour) |
| `--g-plinko-rim`, `-rail`, `-rail-dark` | Board stroke and side rails |
| `--g-plinko-peg`, `-peg-highlight`, `-peg-shade`, `-peg-shadow` | Peg ramp and shadow |
| `--g-plinko-slot-{low,mid,high,mega}` (+ `-text`) | Bucket fill and label colour per payout tone |
| `--g-plinko-slot-shine`, `-slot-pulse` | Bucket gloss strip and landing flash |
| `--g-plinko-ball`, `-ball-light`, `-ball-dark`, `-ball-glow`, `-ball-highlight`, `-ball-shadow`, `-ball-trail` | Ball ramp and effects |
| `--g-plinko-outline`, `--g-plinko-outline-w` | Ink outline (colour, px; 0 = none) around pegs, ball and buckets |
| `--g-plinko-recess` | Strength (0 to 1) of the inner shadow along the top of the board |
| `--g-plinko-font` | Bucket label font |
| `--g-plinko-slab` | Extruded edge under the board frame |
| `--g-finish` | `flat` draws solid shapes: no gradients, highlights, bevels, glow or shadows |

Physics is untouched: only colours, finish and images are parameterised.
