# Ring of Fortune

A ring of forty beads spins past a fixed pointer — back the colors you think it stops on.

## How it plays

Instant play. Enter a stake next to each color you want to back (one color or all four; ½ and 2× adjust it, Clear takes all stakes off), then press **Bet**: the total is taken, the ring spins for 3 s and stops with one bead at the pointer, which stays at the bottom of the ring. Only the stake on that bead's color pays. The stakes stay in place for the next bet, and editing them clears the last result.

Sound: clips from `assets/games/ring-of-fortune/assets/sounds`, one at a time. `spin.mp3` starts on the same `spinId` that starts the spin and stops when the round settles, then `win.mp3` or `lose.mp3` plays. A void bet stays silent and a stake back gets the platform's chirp. The clips are unlocked and the sound engine started on the player's first gesture (`sound.warm`), because starting it holds up the page and would otherwise delay the first bet's spin. All of it follows the footer's sound toggle, and leaving the game silences it.

Wheel: `Ring.svg` draws 32 wedges for the ring's 40 beads, 11.25° apart. `WEDGE_OF_BEAD` gives each bead a wedge of its own color, and the wheel rests with that wedge's center at the arrow's tip. Wedge counts are art, not odds: the chances below come from the beads alone.

Leaving the game settles a spin in progress at once. Switching demo mode voids a bet in play (it came out of the other wallet).

Layout: controls column (a stake per color, Bet) · stage with a header on top (status pill left, recent results right), the spinning ring with its fixed pointer and the hub, and a summary of the four colors under it. A result popup (`StageResultToast`) shows each round's outcome until the next bet or a stake change: what the round paid with the stake included (the landed color's multiplier beside it), or the stake lost when nothing paid; on phones it's a banner that fades after 3 s.

## Math

| Color | Beads | Chance | Pays | RTP |
|---|---|---|---|---|
| Blue | 20 | 50% | 1.92× | 96% |
| Pink | 12 | 30% | 3.2× | 96% |
| Gold | 6 | 15% | 6.4× | 96% |
| Pearl | 2 | 5% | 19.2× | 96% |

A round draws one float from the seeded source and picks a bead uniformly (`utils/colorOrbit.ts → drawBead`), so the verifier replays it exactly. Payouts are rounded to the cent.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry (demo game: local wallet, no server) |
| `ColorOrbitContent.tsx` | Sound hook; settles a spin in progress on unmount |
| `components/ColorOrbitFrame.tsx` | `GameFrame` (controls column · stage · footer, history and stats below) |
| `components/ColorOrbitControls.tsx` | Stakes and the Bet button |
| `components/ColorOrbitStage.tsx` | Status pill, the ring with its hub, the color summary, the result popup |
| `components/OrbitRing.tsx` | The spinning ring of beads, the fixed pointer and `BeadDot` |
| `store/colorOrbitStore.ts` | Stakes, wallet, settlement, history |
| `utils/colorOrbit.ts` | The ring, the wheel art's wedges, the multipliers, the draw, the spin time |
| `utils/colorStyle.ts` | Color tokens |
| `fair/` | Provably-fair registration and the verifier's picture of a round |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { colorOrbitGame } from './color-orbit';
export const games = [colorOrbitGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `COLOR_ORBIT_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `color-orbit-pointer` | square, 440 × 440 units | the pointer, over the ring with its tip at the bottom marker; does not rotate |
| `game-logo-color-orbit` | wide | footer logo |

Variables: `--g-color-orbit-blue|pink|gold|pearl` (the four colors), `--g-color-orbit-pointer`, plus the shared dials. The beads honour `--g-finish: flat` (no highlight), `--g-outline-w` and `--g-outline-c`; the landed bead's halo follows `--g-glow`.
