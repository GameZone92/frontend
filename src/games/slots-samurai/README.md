# Slots Samurai

A 5-reel, 3-row, 40-line video slot set in a misty bamboo forest: Wilds and Scatter Free Spins (wins ×2, retriggers up to 180 spins). Virtual credits only.

## Setup

The game lives in this folder and plugs into the Winpeer games kit like every other game.

```bash
npm install                      # once (adds Vitest for the test suite)
npm run dev                      # open http://localhost:5173/game/slots-samurai
npm test                         # engine test suite (Vitest)
npx vite-node src/games/slots-samurai/tools/rtpReport.ts   # exact RTP breakdown + simulation
```

It is registered in `src/games/installedGames.ts` (last in the list) and has a catalogue entry in `src/landing/data/catalog.ts`. Nothing else outside this folder is touched.

## How it plays

- **Bet**: the standard bet field (type an amount, ½, 2×, quick amounts), between $0.40 and $200 (`SLOT_CONFIG.bet`). All 40 lines are always played at bet ÷ 40. The controls column uses the platform's own components and colours, like every other game.
- **Spin** (or Space): the bet is taken and the engine settles the spin at once. Only then do the reels animate, stopping left to right. Press **Stop** (or click the reels) to land them quickly; the result does not change. A third Scatter can make the last qualifying reel spin longer (anticipation).
- **After a spin** a popup in the centre of the stage shows the result: *You win +$x* or *No win*. Big / Mega / Epic wins (10× / 25× / 50×) get a full celebration instead. Each winning payline is drawn over the reels in one colour (the win green, the same for every line): its whole pattern across the five reels, through the exact centre of the symbol on every reel, with a frame round each matching symbol. Winning symbols glow and the rest dim. With several winning lines, all show together, then each in turn. Everything stays until the next spin starts.
- **No Auto Spin or Turbo**: every paid spin is started by the player, at one speed. (Free Spins still play themselves once started.)
- **Footer**: rules, sound on/off, paytable (symbols, the 40 paylines, features & RTP), bet history, statistics, fullscreen.
- **Below the frame**: My Bets (every spin and free spin, with a provably-fair Verify column) and Stats (base game and Free Spins kept apart).
- **Reload safety**: the session is persisted. A spin interrupted by a reload is settled exactly once, and a Free Spins round picks up where it was. Saves from the earlier build that held a Samurai Bonus are cleaned up on load (its rows and states are dropped).

## Features

| Feature | Trigger | What happens |
|---|---|---|
| Wild | — | Substitutes for every paying symbol, never for the Scatter. A line starting with Wilds pays as the first regular symbol or as Wilds, whichever is more. Wilds that complete a win glow. |
| Free Spins | A Scatter on each of reels 2, 3 and 4 | 10 spins at the triggering bet, wins ×2, extra Wilds on every reel, +10 per retrigger up to 180 per round. The scene shifts to moonlight; the round ends with a summary. |

## Maths

Theoretical RTP **96.70%** (computed exactly by `engine/rtp.ts`, not simulated):

| Part | Share |
|---|---|
| Base game lines | 60.61% |
| Free Spins (≈ 1 in 106 spins, ≈ 10.8 spins per round, ≈ 3.57× bet per free spin) | 36.09% |
| **Total** | **96.70%** |

Hit frequency ≈ 44%; Free Spins carry ≈ 37% of the return (high volatility).

### Retuning the RTP

Everything lives in `engine/config.ts` (`SLOT_CONFIG`): paytable, reel strip compositions, feature settings and `targetRtp`. After a change, run the RTP report. Coarse knobs are the Wild counts on the base and free reels (base game and Free Spins share) and the Scatter counts (trigger rate); a low symbol's count on a single reel is the fine adjustment (the 3 extra Kings on free reel 4 land the current figure). `__tests__/reelsAndRtp.test.ts` fails if the exact RTP drifts more than 0.01% from `targetRtp`.

### Randomness and real money

Each spin draws one float per reel from the provably-fair seed stream (`beginFairRound`), or from `crypto.getRandomValues` if no seed pair is available. **This build is virtual credits only.** Real-money play needs a server-authoritative RNG and payout engine; the browser should only animate results it is given.

## Architecture

The engine (`engine/`) is plain TypeScript with no React, timers or DOM:

| Module | File |
|---|---|
| SymbolManager | `engine/symbols.ts` |
| ReelEngine (strips, stops, windows) | `engine/reels.ts` |
| PaylineEngine (40 lines) | `engine/paylines.ts` |
| WildEngine (substitution rules) | `engine/wild.ts` |
| WinCalculator | `engine/winCalculator.ts` |
| ScatterEngine | `engine/scatter.ts` |
| FreeSpinsEngine | `engine/freeSpins.ts` |
| SlotEngine (one spin as data) | `engine/slotEngine.ts` |
| GameStateManager (IDLE, SPINNING, STOPPING, WIN_PRESENTATION, FREE_SPINS_INTRO, FREE_SPINS, BONUS_RESULT = the Free Spins summary) | `engine/stateMachine.ts` |
| Game session (wallet, feature queue, recovery) | `engine/session.ts` |
| Statistics / RTP | `engine/stats.ts`, `engine/rtp.ts` |
| AnimationManager (timings, reel motion curve) | `animation/animationManager.ts` |
| SoundManager (Web Audio, no files) | `audio/soundManager.ts` |

`store/slotsSamuraiStore.ts` (Zustand) drives the session on the AnimationManager's timeline, runs Free Spins, and records history, statistics and provably-fair rounds.

## Files

| Path | Purpose |
|---|---|
| `index.ts`, `SlotsSamuraiContent.tsx` | Game definition (lazy), sound hook, resume / suspend |
| `components/SlotsSamuraiFrame.tsx` | Frame, footer actions (paytable, history, stats, fullscreen), Space to spin |
| `components/SlotsSamuraiControls.tsx` | Bet field, Spin / Stop |
| `components/SlotsSamuraiStage.tsx` | Background, reel frame with the Total Payout pill, overlays; status pill |
| `components/Reels.tsx`, `WinLines.tsx`, `useWinDisplay.ts` | Reels (each spin's column rendered once and moved by a compositor animation, so the main thread never drives the motion); winning paylines (SVG over the symbols, measured from the cells, redrawn on resize) and highlights |
| `components/FeatureOverlays.tsx` | Centre result popup, big wins, Free Spins intro / summary, retrigger banner |
| `components/SymbolArt.tsx`, `Backdrop.tsx` | Symbol icons (with vector fallbacks), background scene |
| `components/PaytableDialog.tsx`, `SlotsSamuraiHistory.tsx`, `SlotsSamuraiStats.tsx` | Paytable, bet history, statistics |
| `fair/` | Provably-fair registration and the static spin frame |
| `__tests__/` | Engine tests (paylines, wins, Wild, Scatter, Free Spins, session, state machine, RTP) |
| `tools/rtpReport.ts` | RTP report |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts`, `skin.css` | Standard game contract files |

## Art

Symbol icons live in `src/assets/games/slots-samurai/images/symbols/` and are picked up by file name in `components/SymbolArt.tsx` (`ICON_FILE`):

| Symbol | File |
|---|---|
| Red Samurai | `red-samurai.png` |
| Golden Katana | `katana.png` |
| Japanese Dragon | `dragon.png` |
| A, K, Q, J, 10 | `a.png`, `k.png`, `q.png`, `j.png`, `ten.png` |
| Wild | `wild.png` |
| Blue Samurai | `blue-samurai.png` (not added yet: drawn from `red-samurai.png` with red and blue swapped until it is) |
| Golden Mask, Scatter | `mask.png`, `scatter.png` (not added yet: drawn as vector art until they are) |

Dropping a file with one of these names into the folder switches that symbol to it, no code change. Icons are square PNGs with transparent padding; `ICON_FRAME` sets how much they are enlarged to fill a cell (and clips the stray glow under the katana). The background is `src/assets/games/slots-samurai/images/slots-samurai-bg.png`. Sounds are synthesised in `audio/soundManager.ts` (koto, taiko, gong), so there are no audio files.

## Skin hooks

The frame keeps the platform colours (`theme.ts` only sets the accent, like Video Poker). Machine tokens (`--ss-*`, matched to the background image) are at the top of `skin.css` and listed in `theme.ts` as `SLOTS_SAMURAI_SKIN_HOOKS`.
