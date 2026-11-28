# Teen Patti

Three cards each to Player A and Player B — back the better hand, or a side bet on the cards.

## How it plays

Rounds run on a loop while the game is on screen: the table opens for 10 s (countdown to the tenth over a bar), then three cards are dealt to each side, A first, from one shuffled deck: each comes off the deck at the top right, lands face down in its slot and turns over. The result shows for 3.5 s before the next round opens, and its winner joins the bead road under the table (last 40 rounds, kept between visits). Set an amount, then click a zone to stake it there (right-click takes the zone's stake back).
Leaving the game closes the loop: bets on an open table are refunded, a deal in progress settles at once. Switching demo mode voids the bets on the table (they came out of the other wallet).

Hands, best first: Trail (three of a kind) · Pure Sequence (straight flush) · Sequence (A-K-Q, then A-2-3, then K-Q-J down to 4-3-2) · Color (flush) · Pair · High Card. Equal hands tie; suits never break a tie.

## Math

Exact odds (one 52-card deck), checked by full enumeration:

- **Player A / Player B**: 1.96× on a win, stake back on a tie (0.11% of rounds). RTP 98.0%.
- **Pair Plus (P+ A / P+ B)**, on that side's own hand whoever wins: Pair 2× · Color 5× · Sequence 6× · Pure Sequence 35× · Trail 50×. RTP 97.6%.
- **6 Cards Bonus**, the best five-card poker hand out of all six cards: Three of a Kind 7× · Straight 12× · Flush 20× · Full House 25× · Four of a Kind 100× · Straight Flush 200× · Royal Flush 1000×. RTP 96.8%.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry (demo game: local wallet, no server) |
| `TeenPattiContent.tsx` | Sound hook; starts the round loop on mount, stops it on unmount |
| `components/TeenPattiFrame.tsx` | `GameFrame` with `layout="stacked"` (controls under the stage) and the players panel as `aside` |
| `components/TeenPattiStage.tsx` | Hands, deck (deal origins measured from the layout), bet table, bead road, countdown, status line, result toast |
| `components/TeenPattiCard.tsx` | The game's own card face and back (stage, deck, thumbnail, verifier) |
| `components/TeenPattiControls.tsx` | The amount each click on the table stakes |
| `components/TeenPattiPlayers.tsx` | The round's bets on the table (rows are `TeenPattiTableBet`, ready for a live feed) |
| `store/teenPattiStore.ts` | Round loop, bets, wallet, settlement, history |
| `utils/teenPatti.ts` | Deck, hand ranking, 6-card evaluation, payout tables |
| `fair/` | Provably-fair registration and the verifier's picture of a round |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { teenPattiGame } from './teen-patti';
export const games = [teenPattiGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `TEEN_PATTI_SKIN_HOOKS`.

The game draws its own cards (`components/TeenPattiCard.tsx`): rank and suit in the top-left corner, which is what shows of the lower cards in a fanned hand, and one large suit bottom right. It honours the shared card slots:

| Slot | Art | Notes |
|---|---|---|
| `card-back` | 5:7 (e.g. 500x700) | whole card back (also the deck); shadow and gloss stay |
| `card-suit-spades\|hearts\|diamonds\|clubs` | square | the corner suit and the large suit; data `{ suit, size }` |
| `card-face-<rank>-<suit>` | 5:7 | optional full-face override (e.g. `card-face-K-spades`) |
| `game-logo-teen-patti` | wide | footer logo |

Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-font`, `--g-perspective` (depth of the turn-over), plus the shared dials (`--g-shadow --g-edge-scale --g-gloss --g-radius-scale`). Dealt cards always turn over in 3D: `--g-flip-mode` is ignored, as the reveal is the deal. `--g-accent` (the platform purple, `--g-primary`) tints the countdown bar, the amount hint and tie beads. Game token: `--g-teen-patti-card-back` (default `#6F00E8`), the field of the card backs and the deck inside their white edge.
