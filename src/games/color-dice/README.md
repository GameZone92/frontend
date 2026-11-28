# Color Dice

Three dice, six colors — back the colors you think will land, and watch for a spark.

## How it plays

Instant play. Set an amount, click colors on the board to put chips on them (each click adds the amount; a click on a color's chip takes the amount back off, and the chip goes at nothing; right-click takes all of a color's chips off), then press **Bet**: the board's total is staked and the round plays out. About one bet in three a **spark** lights one color first (1.2 s), then the three dice tumble in the box and land one after another (2 s). The stage's header shows the round's status and the latest rounds' multipliers; the chips stay on the board for the next bet, and editing the board clears the last result from it.

There is one mode: the player presses Bet for each round. The store still has auto play (`startAuto`, its limits and session net), but no UI reaches it for now.

Sound: a background track loops while the game is open (from the player's first click or key press, as browsers require; paused while muted or in a hidden tab). `normal.mp3` plays as the dice start to tumble (after the spark's wait on a spark round), `win.mp3` or `lose.mp3` when it settles by its net; a spark and a stake coming back keep the platform's chirp. All of it follows the footer's sound toggle.

Leaving the game settles a roll in progress at once. Switching demo mode voids a demo bet in play (it came out of the other wallet); a server round in play shows its result at once (it is already settled on the server).

Server: a signed-in player off demo plays on the backend (`backend/src/games/color`). Bet sends the board to `POST /api/color/play` (`{ bets: { yellow: 10, ... } }`), which stakes it, draws the round from the player's seed pair, pays out and returns the round with the new balance; the store then plays the spark and the roll on that outcome. The stake comes off the balance optimistically and is synced from the server's balance when the round settles. `GET /api/color/history` loads the player's rounds into `history`; demo rounds stay local in `demoHistory`, drawn from the local seed pair. The backend draws the same six floats in the same order, so the verifier replays server rounds too (fairness id `color-dice`).

Layout: controls column (amount, Bet) · stage with a header on top (status pill left, recent results right), the payouts panel docked on the stage's left edge (folds away), the dice machine (an open box with string lights around it and a banner across it) and the color board with its clear button. That is the full design, on a stage 854 px wide or more. Narrower, the payouts become a one-line strip under the board, so the machine and the board keep their size down to a 708 px stage, then shrink together (`--cd-s` in `components/color-dice.css`). Under 560 px they stack, each fitted to the stage on its own.

Colors: Yellow · White · Pink · Blue · Orange · Green.

## Math

Each die showing a staked color pays 1× the stake on top of the stake back: 1, 2 or 3 matching dice return 2×, 3×, 4× (the classic paytable, RTP 199/216 = 92.1% on its own).

The spark (chance 1/3, drawn once the bet is in) picks one color uniformly and a multiplier that replaces the 1× per matching die:

| Per die | Share of sparks |
|---|---|
| 2× | 78% |
| 3× | 14% |
| 5× | 5% |
| 10× | 2.5% |
| 25× | 0.5% |

RTP = 199/216 + (1/3) × (E[M] − 1) / 12 with E[M] = 2.605: **96.59% on every color**, checked by exact enumeration. Top win: 1 + 3 × 25 = **76×**.

A round always draws six floats from the seeded source, in this order: spark or not, spark color, spark multiplier, die 1, die 2, die 3 (`utils/colorDice.ts → drawRound`), so the verifier replays it exactly.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `ColorDiceContent.tsx` | Sound hook; settles a roll in progress on unmount |
| `components/ColorDiceFrame.tsx` | `GameFrame` (controls column · stage · footer, history and stats below) |
| `components/ColorDiceControls.tsx` | Amount and the Bet button |
| `components/ColorDiceStage.tsx` | Status pill, docked payouts, dice machine (box, banner), color board with chips; scales to the stage |
| `components/color-dice.css` | The scene's art and sizes (the stage background, box, string lights, panel, tiles) |
| `components/ColorDiceDie.tsx` | One color die, a `Die3D` cube: tumbles around its X and Y axes per roll, lands on its color with the other faces in shade; `ColorDieIcon`, a flat face of the same die for the history and the verifier |
| `components/ColorFace.tsx` | The color panel (die faces, board), `ColorTile` (a small board tile) and the spark's bolt and `SparkBadge` |
| `hooks/useSound.ts` | Background track, bet / win / lose clips, spark and stake-back chirps |
| `store/colorDiceStore.ts` | Board, bets, wallet, server play (`/color/play`, `/color/history`), settlement, history (and auto play, unused for now) |
| `hooks/useColorDiceRounds.ts` | The rounds on show: demo rounds in demo mode, server rounds otherwise |
| `utils/colorDice.ts` | The draw, spark table, payouts |
| `utils/colorStyle.ts` | Color tokens, ink and the panel gradient |
| `fair/` | Provably-fair registration and the verifier's picture of a round |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { colorDiceGame } from './color-dice';
export const games = [colorDiceGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `COLOR_DICE_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `color-dice-face-<color>` | square | one color's panel on the dice, the board and the history; data `{ color }` |
| `game-logo-color-dice` | wide | footer logo |

Variables: `--g-color-dice-yellow|white|pink|blue|orange|green` (the six colors), `--g-color-dice-spark` (the spark's banner and badges; the site's gold), `--g-die` (the die body around the color panels), `--g-perspective` (set in `theme.ts`, since the platform's default is none), plus the shared dials. The dice on the stage are always cubes: `--g-die-mode` doesn't apply to them. `--g-accent` (the platform violet, `--g-primary`) tints the "select your colors" banner, the stakes on the board and the amount hint. The banner uses `--g-font-heading`.
