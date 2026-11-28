# Bingo

Play up to 50 cards, watch 20 balls drop, get paid by completed lines.

## How it plays

Player picks how many cards to play (1, 10, 25 or 50) and a bet per card. Each card is a 5×5 grid of numbers from 1–50 with a free centre square. On Bet, 20 balls are drawn from 50. Each card pays on its own count of completed rows, columns and diagonals (1 line 5× … 6+ lines 10,000×); the round pays the sum across cards.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `BingoContent.tsx` | Sound hook, auth reset, renders the frame |
| `components/` | Frame, Controls, Stage (tube, card tray, paytable), CardView, CardModal, Ball, Stats, History, Thumbnail |
| `store/bingoStore.ts` | Cards, round state, draw sequencing |
| `utils/bingo.ts` | Card generation, ball draw, line evaluation, paytable, ball tones |
| `hooks/useSound.ts` | Ball and result sounds |
| `fair/` | Provably-fair registration and the verifier view |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { bingoGame } from './bingo';
export const games = [bingoGame /* ... */];
```

## Skin hooks

Skins (`core/skins/SKINNING.md`) re-theme the game with variables and art slots; nothing else in the game changes.

| Asset slot | Meaning (art convention) |
|---|---|
| `bingo-ball` | drawn ball in the tube and the fair view: round art filling the slot, the number is drawn on top; `data: { number, tone }` |
| `bingo-daub` | mark over a daubed cell: square art filling the cell, the number is drawn on top; `data: { number }` |
| `bingo-free` | free centre square: square art ~60% of the cell |

| Token | Meaning (default) |
|---|---|
| `--g-bingo-card-bg` | fill of a card (`--g-surface`) |
| `--g-bingo-card-border` | hairline around a card (none) |
| `--g-bingo-cell` | fill of an unmarked cell (`--g-surface-3`) |
| `--g-bingo-daub` | fill of a daubed cell (`--g-success`) |
| `--g-bingo-daub-fg` | number on a daubed cell (`--g-success-fg`) |
| `--g-bingo-free` | fill of the free centre square (`--g-gold`) |
| `--g-bingo-free-fg` | star on the free square (`--g-gold-fg`) |
| `--g-bingo-win-ring` | ring, multiplier and tiles of a winning card (a lighter `--g-primary`) |
| `--g-bingo-win-fg` | number on a winning tile (`--g-fg`) |
| `--g-bingo-ball-fg` | number on the non-gold balls (per tone) |
| `--g-bingo-well-ring` | ring around the latest ball (none) |
| `--g-bingo-tray-bg` | background of the card plate (dark gradient) |
| `--g-bingo-tube-bg` | background of the ball tube (`--g-bg` darkened) |

Ball colours follow the number range through the shared tones: 1–10 `--g-danger`, 11–20 `--g-info`, 21–30 `--g-success`, 31–40 `--g-violet`, 41–50 `--g-gold`.

The `depth` skin restores the original Bingo look through these hooks: its tokens are at the end of `core/skins/depth.css` and its gradient balls and neon daub fill are in `core/skins/depth.assets.tsx`.

The same lists are exported as `BINGO_SKIN_HOOKS` from `theme.ts`. `skin.css` holds the card plate, card and tube, driven by the shared dials.
