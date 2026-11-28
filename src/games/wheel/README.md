# Wheel

Spin the wheel — land on a slice, take the multiplier.

## How it plays

Player picks risk (Low / Medium / High) and segment count (10–50). Spinning the wheel lands on one segment uniformly at random; that segment's multiplier is the payout.

## Math

- **House edge**: 4% (target EV 0.96 per spin)
- **Low risk**: 80% segments pay 1.2x, 20% pay 0x
- **Medium**: repeating pattern of 0x / 1.5x / 2x / 3x
- **High**: 1 jackpot segment (segments x 0.96x), rest pay 0x

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `WheelContent.tsx` | Grid layout |
| `components/` | Board (animated wheel SVG), Panel, Stats, History, Thumbnail |
| `store/wheelStore.ts` | Round state, spin animation timing |
| `utils/wheel.ts` | Per-risk segment payout tables |
| `rules.ts`, `history.ts`, `types.ts` | Standard contract files |

## Install

```ts
import { wheelGame } from './wheel';
export const games = [wheelGame /* ... */];
```

## Skin hooks

Wheel is skinnable (see `core/skins/SKINNING.md`). Hooks are listed in `theme.ts` as `WHEEL_SKIN_HOOKS`; every colour is in `WHEEL_COLORS` as `var(--g-wheel-*, default)`. The SVG honours `--g-finish: flat` (solid fills, no highlights, no body thickness) and `--g-tilt` / `--g-perspective`-style dials (`--g-wheel-perspective` for the distance). With `--g-outline-w > 0` the slices get ink outlines.

| Asset slot | Meaning |
|---|---|
| `wheel-rim` | Ring art over the segments (replaces steel rim, side, bezel, lights). Square, 420 x 420 units centred on the wheel; keep the middle transparent. Does not rotate |
| `wheel-hub` | Centre cap (replaces base, dome, pin). Square, 144 x 144 units, centred. Does not rotate |
| `wheel-pointer` | Marker at 12 o'clock. Art points DOWN, tip at the bottom centre; 40 x 54 units, the top overhangs the rim |
| `wheel-face` | Art under the coloured ring (replaces the dark spokes). Square, 368 x 368 units, centred; rotates with the wheel |

All slots get `data: { segments, risk }`.

| Token | Meaning |
|---|---|
| `--g-wheel-slice-{zero,low,mid,high,mega}-{a,b}` | Segment colours per multiplier band (even / odd) |
| `--g-wheel-slice-deep-mid` | The 2x slices in medium risk |
| `--g-wheel-interior-a` / `-b` | Alternating dark spokes behind the ring |
| `--g-wheel-hub-base-a/-b`, `--g-wheel-hub-dome-a/-b/-c` | Hub gradients |
| `--g-wheel-rim-a` … `-d`, `--g-wheel-side-a/-b` | Steel rim and body gradients |
| `--g-wheel-under`, `--g-wheel-well`, `--g-wheel-hub-shadow` | Dark discs |
| `--g-wheel-brass` | Brass colour (rim lights, pointer, hub pin); default `var(--g-gold)` |
| `--g-wheel-ink` / `--g-wheel-shine` | Neutral dark / light for strokes and highlights |
| `--g-wheel-perspective` | Perspective distance of the tilted wheel (default 1100px) |
