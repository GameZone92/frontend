# Blackjack

Get closer to 21 than the dealer without busting.

## How it plays

Player gets 2 cards, dealer gets 2 (one hidden). Actions: **Hit** (take another card), **Stand** (end turn), **Double** (double the bet, take exactly one more card). Dealer auto-plays on a timer with hole-card flip animation. Hitting 21 mid-hand auto-stands. Reserved-height action button row prevents layout shifts.

## Math

- **Dealer rule**: S17 (stands on soft 17)
- **No split / no insurance** (kept simple)
- **Payouts**:
  - Blackjack (21 on first 2 cards): 3:2 · 2.5×
  - Regular win: 1:1 · 2×
  - Push: 1× · stake returned
  - Bust / loss: 0×

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `BlackjackContent.tsx` | Grid layout |
| `components/` | Board (animated card dealing), Panel, Stats, History, Thumbnail |
| `store/blackjackStore.ts` | Hand state, dealer auto-play, double mechanic |
| `utils/blackjack.ts` | Card values, dealer logic, outcome resolution |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { blackjackGame } from './blackjack';
export const games = [blackjackGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `BLACKJACK_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `blackjack-shoe` | 5:6 (e.g. 400x480) | dealer's deck shoe, replaces the three face-down cards |
| `blackjack-bet-circle` | square (e.g. 144x144) | betting circle; replaces the dashed ring, chips stay on top |
| `chip` | square | shared chip art (stake stacks) |
| `card-back` | 5:7 (e.g. 500x700) | whole card back; shadow and gloss stay |
| `card-suit-spades\|hearts\|diamonds\|clubs` | square | glyph for indices, pips and the centre suit; data `{ suit, size }` |
| `card-court-J\|Q\|K` | ~1:2 (e.g. 300x600) | fills the framed panel of a court card; data `{ suit, size, rank }` |
| `card-face-<rank>-<suit>` | 5:7 | optional full-face override, checked first (e.g. `card-face-K-spades`) |

Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-edge --g-card-font --g-card-back-shade`, textures `--g-tex-card-face --g-tex-card-back --g-tex-felt`, `--g-flip-mode` (`flip` | `fade`), `--g-tilt` (card fan / ghost slots), plus the shared dials. No game-specific tokens.
