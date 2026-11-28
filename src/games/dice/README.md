# Dice

Pick a target, roll under or over — instant payouts.

## How it plays

Each round rolls a uniform 0.00 – 99.99. Player slides a target between 2.00 and 98.00 and picks **Roll Under** or **Roll Over**. Win when the roll lands on the chosen side. Multiplier = `0.96 / winChance` — higher target / lower chance → bigger payout.

## Math

- **House edge**: 4%
- Win chance: continuous from 2% (target 98.00 under) up to 98% (target 2.00 under)
- Multiplier auto-computed from `0.96 / winChance`

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `DiceContent.tsx` | Grid layout |
| `components/` | Board (slider + result dot), Panel, Stats, History, Thumbnail |
| `store/diceStore.ts` | Round state, roll resolution |
| `utils/dice.ts` | Multiplier formula |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { diceGame } from './dice';
export const games = [diceGame /* ... */];
```

## Skin hooks

Dice is skinnable (see `core/skins/SKINNING.md`). Hooks are listed in `theme.ts` as `DICE_SKIN_HOOKS`; the materials live in `skin.css` and follow the shared dials.

| Asset slot | Meaning |
|---|---|
| `dice-handle` | The target grip on the track. Vertical art, about 24 x 44 px, centred on the target. `data: { pct }` |
| `die-face-1` … `die-face-6` | Art on a die face (replaces the pips). Square. `data: { value }`. Used in cube and flat die modes |

| Token | Meaning |
|---|---|
| `--g-dice-handle` | Base colour of the handle |
| `--g-dice-handle-hi` / `--g-dice-handle-lo` | Top / bottom colours of the handle gradient (only with gloss > 0) |
| `--g-dice-handle-grip` | Colour of the grip lines |

The rail, win/lose zones and readouts use the shared materials and the `--g-tex-surface` / `--g-tex-tile` textures; the die uses `--g-die-mode`.
