# Baccarat

Bet Player, Banker, or Tie — closest to 9 wins.

## How it plays

Multi-bet board (Player / Banker / Tie chips). Card points: 2–9 face value, 10/J/Q/K = 0, Ace = 1. Hand total = sum mod 10. Both hands play themselves out via Punto Banco third-card rules. Closest to 9 wins; same total → Tie. Cards drip in on a timer with a "third-card phase" pause.

## Math

- **Payouts**:
  - Player — 1:1 · 2×
  - Banker — 1:1 · 1.95× (5% commission)
  - Tie — 8:1 · 9×
- **House edge**: ~1.06% on Banker, ~1.24% on Player, ~14.4% on Tie (standard Baccarat)

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `BaccaratContent.tsx` | Grid layout |
| `components/` | Board (Player/Banker hand panels), BetBoard, Panel, Stats, History, Thumbnail |
| `store/baccaratStore.ts` | Round state, multi-bet chips, third-card timer |
| `utils/baccarat.ts` | Punto Banco third-card draw rules, hand-total math |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { baccaratGame } from './baccarat';
export const games = [baccaratGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `BACCARAT_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `baccarat-pad-player\|tie\|banker` | ~2.3:1 (e.g. 360x200) | background art on each bet pad, behind the label; data `{ label, tone, stake }` |
| `baccarat-plaque` | ~3.5:1 (e.g. 280x80) | background art of the Player / Banker total plaque |
| `chip` | square | shared chip art (stake stacks) |
| `card-back` | 5:7 (e.g. 500x700) | whole card back; shadow and gloss stay |
| `card-suit-spades\|hearts\|diamonds\|clubs` | square | glyph for indices, pips and the centre suit; data `{ suit, size }` |
| `card-court-J\|Q\|K` | ~1:2 (e.g. 300x600) | fills the framed panel of a court card; data `{ suit, size, rank }` |
| `card-face-<rank>-<suit>` | 5:7 | optional full-face override, checked first (e.g. `card-face-K-spades`) |

Variables: `--g-card-paper --g-card-ink --g-card-red --g-card-edge --g-card-font --g-card-back-shade`, textures `--g-tex-card-face --g-tex-card-back --g-tex-felt`, `--g-flip-mode` (`flip` | `fade`), `--g-tilt` (card fan / ghost slots), plus the shared dials. No game-specific tokens.
