# Video Poker

Hold the keepers, redraw the rest — paid by final hand.

## How it plays

Skill-based 5-card draw poker. Place a bet, hit **Deal** → 5 cards face up. Tap cards to mark **HOLD**; un-held cards get replaced on **Draw**. Final hand evaluated against the **9/6 Jacks or Better** paytable.

## Math

- **Paytable** (9/6 Jacks or Better):
  - Royal Flush — 800x
  - Straight Flush — 50x
  - Four of a Kind — 25x
  - Full House — 9x
  - Flush — 6x
  - Straight — 4x
  - Three of a Kind — 3x
  - Two Pair — 2×
  - Jacks or Better — 1× (push)
- **RTP** with optimal play: ≈ 99.54% (well-known)

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `VideopokerContent.tsx` | Grid layout |
| `components/` | Board (5-card layout + HOLD overlay), Panel, Stats, History, Thumbnail |
| `store/videopokerStore.ts` | Hand state, hold flags, draw resolution |
| `utils/videopoker.ts` | Hand-ranking + paytable evaluation |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { videopokerGame } from './videopoker';
export const games = [videopokerGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `VIDEOPOKER_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `videopoker-held` | ~3:1 (e.g. 240x80) | art on the HELD plaque above a held card |
| `videopoker-hold-button` | ~3:1 (e.g. 288x96) | art on the Hold button; data `{ held }` |
| `card-back` | 5:7 (e.g. 500x700) | whole card back; shadow and gloss stay |
| `card-suit-spades\|hearts\|diamonds\|clubs` | square | glyph for indices, pips and the centre suit; data `{ suit, size }` |
| `card-court-J\|Q\|K` | ~1:2 (e.g. 300x600) | fills the framed panel of a court card; data `{ suit, size, rank }` |
| `card-face-<rank>-<suit>` | 5:7 | optional full-face override, checked first (e.g. `card-face-K-spades`) |

Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-edge --g-card-font --g-card-back-shade`, textures `--g-tex-card-face --g-tex-card-back --g-tex-felt`, `--g-flip-mode` (`flip` | `fade`), `--g-tilt` (card fan / ghost slots), plus the shared dials. No game-specific tokens.
