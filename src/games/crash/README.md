# Crash

Watch the multiplier climb — cash out before the sphere crashes.

## How it plays

A multiplier counter rises in real time from 1.00× upward. The player must hit **Cash out** before a random crash point — payout = bet × multiplier at cash-out. Miss the cash-out window → bet lost.

## Math

- **House edge**: 4%
- **Crash-point distribution**: heavy-tailed — high multipliers are possible but rare
- **Live "fake players" stream** in the sidebar for ambience

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry — exports `crashGame: GameDefinition` |
| `CrashContent.tsx` | Top-level grid (panel · stats · history · board) |
| `components/` | Board (chart), BetPanel, History, Stats, Thumbnail, PlayerStream |
| `store/crashStore.ts` | Zustand store: rounds, multiplier tick, player stream |
| `utils/crash.ts` | Crash-point generator, formatting helpers |
| `rules.ts` | "How to play" popup content |
| `history.ts` | Adapter to the unified ledger (`UnifiedRound[]`) |
| `types.ts` | `Round`, `FakePlayer`, etc. |
| `hooks/useSound.ts` | Tick + crash sound effects |

## Install

```ts
// src/games/installedGames.ts
import { crashGame } from './crash';

export const games = [
  crashGame,
  // ...other games
];
```

Drop the `crash/` folder under `src/games/` and add the line above. No other config needed.

## Skin hooks

Crash is skinnable (see `core/skins/SKINNING.md`). Hooks are listed in `theme.ts` as `CRASH_SKIN_HOOKS`; colours live in `CRASH_COLORS`. The chart honours `--g-finish: flat` (solid fills, no highlights) and the dials (`--g-edge-scale`, `--g-gloss`, `--g-glow`, `--g-shadow`).


| Token | Meaning |
|---|---|
| `--g-crash-curve-low` / `-mid` / `-high` | Live curve and multiplier colour ramp (1x, 2x, 10x+) |
| `--g-crash-curve-idle` / `--g-crash-curve-crashed` | Curve colour before take-off / after the crash |
| `--g-crash-ink` / `--g-crash-shine` | Neutral dark / light used for outlines and highlights |
