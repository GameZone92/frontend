# Russian Roulette

Survive your own shots to build a multiplier, then switch and shoot the enemy to win. Modelled on hash.game's Bullet Spin.

## How it plays

The scene is seen from your seat: the enemy across the table, your hands on its edge. Load 1–5 bullets (the Bullets selector, or click a hole of the cylinder) and press **Fire**. One bet is one **round**, played on one six-chamber cylinder: the bullets go into random chambers when the bet is placed, and every shot of the round, yours or the enemy's, uses the next chamber. Nothing is re-spun, so the risk climbs as chambers are used up.

- **Fire** shoots yourself. An empty chamber is a *click*: you survive and the multiplier goes up. A loaded one is a *bang*: the round ends and the bet is lost. Fire as many times as you like.
- **Switch** (on the stage) hands the gun to the enemy for **one automatic shot**. If it fires he dies and you win `bet × multiplier`. If he survives the gun comes back to you.
- **Switch rules.** It is locked at the start of a round and opens after one of your own shots. When the gun comes back after the enemy survived you shoot first again before it re-opens.
- **Certain shots play themselves.** Once every chamber left is loaded there is no choice to make, so the next shot fires automatically, taken by the other side from the last shooter: the enemy after you survive (you win), you after he survives (you lose).
- Surviving never pays by itself: a round pays only when the enemy dies. The multiplier only grows when *you* survive a shot, never when the enemy does.

Animation: your right hand grips the revolver on the table, drags it towards you and lifts it out of view (to your head, off camera); the enemy raises his own revolver to his temple. A bang on his side makes his head jerk and him collapse. A bang on yours is a white flash, the view goes red, blood splatters across the centre, and your left arm twitches and drops out of view; both arms and the splatter stay until the next bet. The Fire and Switch buttons show the current risk (`loaded / chambers left`).

The cylinder in the corner hides the bullets during a round. Fired chambers show their shot number, ringed green for your shots and gold for the enemy's; the whole cylinder is revealed when the round ends.

## Math

- Risk of the next shot: `bullets / chambers left` (every bullet is still in the cylinder while the round runs). It is the same for you and the enemy.
- Each survived shot of yours multiplies the multiplier by `1 / (1 − risk)`, i.e. 1 ÷ the odds you just beat; the **3% edge** is taken once, on the first survived shot. Multipliers are floored to the cent. With 1 bullet the ladder is 1.16x, 1.45x, 1.94x, 2.91x, 5.82x.
- The enemy surviving leaves the multiplier alone but uses a chamber, so your next shot is riskier (and pays more for surviving it).
- **RTP 97%** for "fire until `k` shots survived, then switch" (checked by simulation for every bullet count and `k`). Lines that leave the enemy surviving into a cylinder of only loaded chambers return less: the forced shot that follows is yours, a certain loss.
- Provably fair: the seeds draw the whole cylinder up front (a seeded shuffle of the bullets over the 6 chambers, `drawLayout`), so verification compares the full layout. The bullet count and who fired each shot are the player's choices, replayed from the snapshot.

## Backend

Signed-in rounds are settled by the backend (`backend/src/games/bullet`, routes under `/api/bullet`):

- `POST /bet` `{ betAmount, bulletCount }` debits the stake, draws the cylinder from the seeds and **takes your first shot**, so the first Fire is a single request.
- `POST /play` `{ gameId, move: 'FIRE' | 'SWITCH' }` resolves one move.
- `GET /active` restores a round in progress on load (reloading mid-round no longer forfeits it). `GET /history` pages the ledger.

A response can hold several shots: the move's own shot, then any **forced** shots the server played after it (only loaded chambers left). The store plays them one after another. The cylinder starts spinning as soon as you press, and the hammer only falls once the server has answered, which hides the request time. The stake leaves the balance as soon as `/bet` answers. A win's balance is applied when the enemy falls. The cylinder (`result.layout`) is revealed by the backend once the round ends.

Demo sessions draw the round locally from the provably-fair pair and keep their own history (persisted in the browser); signed-in history comes from the backend.

## Art: swapping the look

All art lives in `assets/images` and is picked up **by file name**, through `import.meta.glob` in `art/manifest.ts`. Nothing is imported directly, so:

- **New look:** drop replacement files with the same names into `assets/images`. Any of `.png .webp .avif .jpg .jpeg .gif .svg` works, so `stage.png` can become `stage.webp`.
- **Missing or broken image:** the piece renders its built-in HTML/SVG drawing (`art/fallbacks.tsx`). That covers a file missing at build time and an image that fails to load at runtime. With an empty folder, the game plays fully on the drawn scene.
- **Different proportions:** update `ratio` (and `frames` for the coin sprite) in `art/manifest.ts`, then line pieces up in `art/layout.ts`. Every position is a percentage of the scene box. Components don't need changes.
- **Without touching the folder:** every piece is also a `<GameAsset>` slot, so a skin, `GameAssetsProvider` or a `--g-asset-<slot>` CSS variable overrides the file (see `core/skins/SKINNING.md`). For example, `<GameAssetsProvider assets={{ 'russian-roulette-enemy': '/art/cowboy.png' }}>`.

Resolution order per piece: slot override → file in `assets/images` → HTML fallback.

| File (`assets/images`) | Slot | Art |
|---|---|---|
| `stage` | `russian-roulette-stage` | Room behind the scene, covers the stage (1680×1200). Keep the edges dark, they fade into the frame |
| `lamp` | `russian-roulette-lamp` | Lantern standing on the table, left (198×377) |
| `lamp-light` | `russian-roulette-lamp-light` | Halo behind the lantern, blurred and screen-blended, flickers (square) |
| `enemy` | `russian-roulette-enemy` | The opponent behind the table; the table hides everything below the chest (800×944) |
| `table` | `russian-roulette-table` | Round table (1318×899) |
| `revolver-table` | `russian-roulette-revolver-table` | Revolver lying on the table, barrel left (1192×402). When you fire your hand carries this same art, unflipped; `GUN_GRIP` in `art/layout.ts` is where the fist holds it |
| `revolver-enemy` | `russian-roulette-revolver-enemy` | Revolver raised during a round, barrel right, muzzle top right (1196×635) |
| `revolver-flash` | `russian-roulette-revolver-flash` | Muzzle flash, bursting right from near its left edge (275×344) |
| `revolver-cylinder` | `russian-roulette-revolver-cylinder` | Cylinder from the back, 6 holes, one straight up (352×353). Hole positions: `CYLINDER_GEOMETRY` in `art/layout.ts` |
| `bullet` | `russian-roulette-bullet` | Back of a cartridge, drawn in loaded holes (square). Not supplied yet, so the drawn cartridge is used |
| `coins` | `russian-roulette-coins` | Sprite sheet of 7 growing coin piles, left to right (2484×300). The bigger the multiplier on offer, the bigger the pile |
| `blood-splatter` | `russian-roulette-blood-splatter` | Splatter centred on the view when your own shot fires (631×521) |
| `hand_left` | `russian-roulette-player-hand-left` | Your left arm, seen through your eyes: sleeve from the bottom-left corner, curled fist top right resting on the table (818×832) |
| `hand_right` | `russian-roulette-player-hand-right` | Your right arm, the mirror of the left: sleeve from the bottom-right corner, fist top left (817×758). The inside of the fist (`HAND_FIST` in `art/layout.ts`) closes on the revolver grip |

The slot list is also exported from `theme.ts` as `RUSSIAN_ROULETTE_SKIN_HOOKS`. A component asset given to the `coins` slot receives `data: { frame, frames }`.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `RussianRouletteContent.tsx` | Sound hook, reset on sign-out, renders the frame |
| `art/manifest.ts` | Art pieces: slot, file name, ratio, sprite frames; discovers the files |
| `art/RouletteArt.tsx` | `useRouletteArt` / `<RouletteArt>`: resolves a piece to override, file or fallback |
| `art/layout.ts` | Camera (scene ratio, backdrop zoom), the position of every piece, the gun-in-hand geometry, cylinder holes, coin frame |
| `art/fallbacks.tsx` | HTML/SVG drawing of every piece |
| `components/RouletteScene.tsx` | Store-free scene and its animations for both shooters, plus `RouletteOverlay` (full-stage red flash, splatter, caption); shared with the fair frame |
| `components/RouletteCylinder.tsx`, `RouletteCoins.tsx` | Cylinder with bullets and hammer; coin sprite frame |
| `components/RussianRouletteStage.tsx` | Store-connected stage: Fire and Switch buttons, status pill, result toast |
| `components/RussianRouletteControls.tsx`, `…Stats.tsx`, `…History.tsx`, `…Frame.tsx` | Standard panels |
| `api.ts` | Backend calls and response types |
| `store/russianRouletteStore.ts` | Round state, `fire` / `switchTurn`, spin/fire timing, settlement (server rounds and demo rounds), `hydrate`, history paging |
| `utils/russianRoulette.ts` | Risk, multiplier ladder, `canSwitch`, seeded cylinder layout, cylinder rotation |
| `fair/` | Provably-fair registration and static frame |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { russianRouletteGame } from './russian-roulette';
export const games = [russianRouletteGame /* ... */];
```
