# Jade

Buy a rough stone, cut it layer by layer, and sell it before it cracks.

## How it plays

A stone has five layers: skin, rind, body, heart and core. Each **Cut** reveals the next one:

- a **jade grade** (Waxy, Ice, Glass, Imperial) multiplies the stone's value by that grade's factor;
- a **Crack** breaks the stone and the bet is lost.

The stone starts at **0.97x**. **Sell** after any cut to collect `bet × value`. Cutting the core sells the stone by itself. After a sale, the layers that were not cut are drawn faded, so the player sees what was left inside.

## Math

Every difficulty has one table of what a cut can reveal (`JADE_TABLES` in `utils/jade.ts`). Each table's `Σ chance × factor` is exactly **1**, so a cut never changes the stone's expected value. Every way of playing returns **97%** (`JADE_RTP`), however many cuts the player makes before selling.

| Difficulty | Crack | Waxy | Ice | Glass | Imperial | Max (5 Imperial) |
|---|---|---|---|---|---|---|
| Easy | 13% | 50% · ×1.05 | 25% · ×1.1 | 10% · ×1.4 | 2% · ×3 | 235.71x |
| Medium | 28% | 40% · ×1.1 | 20% · ×1.4 | 10% · ×2 | 2% · ×4 | 993.28x |
| Hard | 42% | 32% · ×1.25 | 16% · ×1.75 | 8% · ×2.5 | 2% · ×6 | 7,542.72x |
| Expert | 57% | 25% · ×1.6 | 12% · ×2.5 | 5% · ×4 | 1% · ×10 | 97,000.00x |

Value after `k` cuts = `0.97 × factor₁ × … × factorₖ`, rounded to cents.

## Provably fair

All five layers are drawn when the stone is bought: one float each from `beginFairRound('jade').random`, mapped through the table's cumulative chances in order (crack first). Cutting only reveals them. The verifier redraws the layers from the seeds and replays the player's choice of when to stop (`cuts`), cut short by the first crack (`cutsReached`).

| Floats consumed | Mapping |
|---|---|
| 5 | float `i` → grade of layer `i` (`gradeFor`) |

Rounds resolve in the browser (no backend endpoint yet). A page reload ends a stone in play, and so does switching demo mode, like the other locally resolved games.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `JadeContent.tsx` | Sound hook, skin styles, frame |
| `components/JadeStone.tsx` | The stone and saw art (store-free; also used by the fair frame and the thumbnail) |
| `components/JadeStage.tsx` | Bench (saw, stone, sparks, reveal), value readout, layer track, odds legend |
| `components/JadeControls.tsx` | Bet, difficulty, Bet / Cut / Sell |
| `store/jadeStore.ts` | Round state: buy, cut, sell, settle |
| `utils/jade.ts` | Odds tables, layer draw, stone value |
| `fair/` | Verifier registration and the static round frame |
| `hooks/useSound.ts` | Synthesised saw, chimes per grade and crack snap, plus the platform chirp / boom |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts`, `skin.css` | Standard contract files |

## Install

```ts
import { jadeGame } from './jade';
export const games = [jadeGame /* ... */];
```

## Skin hooks

Jade is skinnable (see `core/skins/SKINNING.md`). Hooks are listed in `theme.ts` as `JADE_SKIN_HOOKS`.

| Asset slot | Meaning |
|---|---|
| `jade-stone` | The stone on the bench. Square. `data: { layers, cuts, outcome }`; `layers` holds one grade or `null` per layer, skin first |
| `jade-saw` | The saw blade above the stone. Square; it spins while cutting |

| Token | Meaning |
|---|---|
| `--g-jade-skin` / `-hi` / `-lo` | The weathered skin round the stone |
| `--g-jade-matrix` / `-hi` / `-lo` | Rough stone of the layers not cut yet |
| `--g-jade-<grade>` / `-hi` / `-lo` | The polished face of `crack`, `waxy`, `ice`, `glass`, `imperial` |
| `--g-jade-speckle` | Grain dots on the skin and matrix |
| `--g-jade-fissure` | The fissures of a cracked stone |
| `--g-jade-blade` / `-hi` / `-lo` | The saw blade steel |
| `--g-jade-spark` | Sparks thrown by the saw |
