# Fish Prawn Crab

Three dice, six symbols — back the symbols, pairs, combinations and colors you think will land.

## How it plays

Rounds run on a loop while the game is on screen: the board opens for 12 s (countdown to the tenth over a bar). When the time is up the board dims and three large dice drop into the middle of the stage, bounce, tumble and land one after another (2.5 s); they stay for another 0.8 s (1.8 s with a popup under them when the player had a stake), then the board comes back with the spots that paid lit for the rest of the 4.5 s result, and the next round opens. Set an amount, then click a spot to stake it there (click again to add more; a click on its chip takes the amount back off, down to nothing; right-click takes all of the spot's stake back; **Clear** takes everything back). Stakes leave the wallet as they go on the board and don't carry over to the next round.

Leaving the game closes the loop: bets on an open board are refunded, a roll in progress settles at once. Switching demo mode voids the bets on the board (they came out of the other wallet).

Symbols, with their colors: Fish and Rooster are red, Crab and Prawn are green, Gourd and Deer are blue.

Layout: stage over the amount, with the round's bets beside them (the frame's `aside`). The stage has the symbol shares across the top (each symbol's share of the last 40 rolls, with a button that lists the last 12), the board and the countdown with the last roll. The board's top row reflows under a 720 px frame: pairs and triples go two groups to a row and Any Triple takes a row of its own. The combinations go from one row of 15 to three of 5.

The dice are on the stage's overlay layer, centered on the part of the stage in view (it can be taller than a phone's screen). A round with a stake gets a popup under the dice, and its result stays beside the countdown: what the round paid with the stake included, or the stake lost when nothing paid. A round that paid less than went in reads "Returned", not "You won". It doesn't use `StageResultToast`, which would sit on top of the board's top-right spots just as they light up.

Sound: the platform's chirp as the dice go, then a chirp on a win or stake back and a boom on a loss. Nothing plays for the outcome of a round without a stake. No clips of its own yet.

## Math

`1:10` pays 10 for every 1 staked and the stake comes back, so it returns 11×. Exact odds over all 216 rolls:

| Bet | Spots | Wins when | Pays | Chance | RTP |
|---|---|---|---|---|---|
| Symbol | 6 | one die / two dice / three dice show it | 1:1 / 1:2 / 1:15.7 | 42.13% | 98.01% |
| Pair | 6 | at least two dice show it | 1:10 | 7.41% | 81.48% |
| Triple | 6 | all three dice show it | 1:180 | 0.46% | 83.80% |
| Any Triple | 1 | all three dice match | 1:30 | 2.78% | 86.11% |
| Combination | 15 | both symbols show | 1:5 | 13.89% | 83.33% |
| One of a Color | 3 | exactly one die shows it | 1:1 | 44.44% | 88.89% |
| Two of a Color | 3 | exactly two dice show it | 1:3 | 22.22% | 88.89% |
| Three of a Color | 3 | all three dice show it | 1:23 | 3.70% | 88.89% |
| Any Color | 1 | all three dice share a color | 1:7 | 11.11% | 88.89% |

The color bets have to be **exactly** that many dice. "At least one" at 1:1 would return 140.7% and "at least two" at 1:3 would return 103.7%, both over 100%.

A round draws three floats from the seeded source, one per die (`utils/fishPrawnCrab.ts → drawDice`), so the verifier replays it exactly. Payouts are rounded to the cent, per spot and then in total. All of the paytable is `PAYS` in that file.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry (demo game: local wallet, no server) |
| `FishPrawnCrabContent.tsx` | Sound hook; starts the round loop on mount, stops it on unmount |
| `components/FishPrawnCrabFrame.tsx` | `GameFrame` with `layout="stacked"` (controls under the stage) and the players panel as `aside` |
| `components/FishPrawnCrabStage.tsx` | Symbol shares and recent rolls, the roll over the board (`DiceRoll`), bet board, countdown, result |
| `components/fish-prawn-crab.css` | The stage's materials: spots, chips, groups, shares, countdown, the roll |
| `components/FishPrawnCrabDie.tsx` | One die, a `Die3D` cube: drops in per roll, bounces and tumbles, and lands on its symbol with the other faces in shade; `SymbolDieIcon`, a flat face of the same die for the status line, the history and the verifier |
| `components/SymbolIcon.tsx` | The six symbols (the game's own art), `ColorPips` and `BetGlyph` (a bet, small) |
| `components/FishPrawnCrabControls.tsx` | The amount each click on the board stakes |
| `components/FishPrawnCrabPlayers.tsx` | The round's bets on the board (rows are `FishPrawnCrabTableBet`, ready for a live feed) |
| `store/fishPrawnCrabStore.ts` | Round loop, bets, wallet, settlement, history |
| `utils/fishPrawnCrab.ts` | Symbols, the board's spots, the paytable, the draw, settlement |
| `utils/colorStyle.ts` | Color tokens, chip amounts |
| `fair/` | Provably-fair registration and the verifier's picture of a round |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { fishPrawnCrabGame } from './fish-prawn-crab';
export const games = [fishPrawnCrabGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `FISH_PRAWN_CRAB_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `fish-prawn-crab-symbol-<symbol>` | square | one symbol on the dice, the board, the players panel and the history; data `{ symbol }` |
| `game-logo-fish-prawn-crab` | wide | footer logo |

Variables: `--g-fish-prawn-crab-red|green|blue` (the three colors), `--g-die` (the die body), `--g-perspective` (set in `theme.ts`, since the platform's default is none), plus the shared dials. The dice on the stage are always cubes: `--g-die-mode` doesn't apply to them. `--g-accent` (the platform violet, `--g-primary`) tints the countdown bar, the stakes on the board, the light under the dice and the amount hint; `--g-gold` the payouts on the groups; `--g-success` the spots that paid. The stage turns the depth dials on for itself (`--g-shadow`, `--g-gloss`, `--g-light`, `--g-deco-display` on `.fpc-stage`): the platform's flat default has them off, and the board's raised spots rely on them.
