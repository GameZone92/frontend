# Bubble Shooter

Chop the bubbles with the croc's axe — every pop pays its multiplier and climbs the wall to the jackpot.

## How it plays

The wall has 8 rows packed like a honeycomb (8 and 7 bubbles, alternating), coloured in pairs of rows from the bottom: green, amber, blue, purple. The croc starts in a gap in the middle of the bottom row (right under the gift), with bubbles beside it and above it.

- **Every chop is one bet.** Click a glowing bubble (or press **Random Bet**) and the croc throws its axe at it from where it stands, never jumping or stepping, whether the bubble is beside it or above it. The axe sticks in the bubble for a moment, then the bubble bursts or knocks it off.
- **Pop:** you win bet × the bubble's multiplier, and once the bubble has burst the croc walks into the hole.
- **Miss:** the axe bounces off and the bet is lost, but the croc stays put and keeps climbing with its next chop. **Three misses in a row** (`ANGRY_AFTER_MISSES`) make it angry for 5 seconds (`ANGRY_MS`): its face goes red, it breathes fire, growls and shakes with rage, chops much faster and the walls fade to red, then it calms down and its misses count from 0 again.
- From its hole the croc can chop the bubbles **beside it and the two above it**; it never goes back down.
- **Mystery bubbles** (???, one in each of the green, amber and blue bands) always pop and pay a random reward, always below the jackpot. The reward is told in its win popup and the result chips, never on the bubble.
- **The gift** in the middle of the top row is the jackpot: popping it pays the jackpot multiplier and finishes the map.
- A finished map (jackpot, or no bubble left in reach) is replaced by a new one; **Change map** deals one any time between throws (a new difficulty does too). Each time the croc comes in from the top of the game and glides down into its starting gap, landing with a squash (`entering` phase, `CROC_ENTER_MS`); nothing can be thrown until it is there.
- Every chop is played by hand: there are no Manual / Auto tabs and no auto play.

## Math

Every throw returns **97%** of the bet on average (`BUBBLE_RTP`), whichever bubble it goes at:

- a bubble (or the gift) showing `m` pops with chance `0.97 / m` and pays `m`;
- a mystery always pops and pays a reward drawn from bands that average about 0.97.

| Difficulty | Green | Amber | Blue | Purple | Jackpot | Mystery reward |
|---|---|---|---|---|---|---|
| Low | 1.1 – 1.4X | 1.6 – 2.4X | 2.6 – 3.4X | 3.6 – 4.9X | 20X (4.85%) | ×0.1 – ×15, avg ≈ 0.97 |
| High | 1.3 – 2X | 2.2 – 3.6X | 4 – 6.5X | 7 – 12X | 100X (0.97%) | ×0.1 – ×30, avg ≈ 0.97 |

Mystery bands (`DIFFICULTIES[d].rewards`): a band is chosen by its chance, then the reward lands anywhere in it. Most rewards are below 1x and a few are large, so that a throw at a mystery is worth the same as any other throw. A mystery that always paid at least the bet would be a sure profit, which a player could farm by betting big only on mysteries.

Maps (`generateMap`) are the player's choice and never decide whether a throw pops: bubble multipliers are drawn within their colour band's range, the croc's gap is always the middle of the bottom row, and each lower band gets one mystery.

## Provably fair

Each throw is its own round: one float from `beginFairRound('bubble-shooter').random` settles it (`resolveThrow`).

| Floats | Mapping |
|---|---|
| 1 | bubble / gift: pops when `f < 0.97 / m`. Mystery: band by cumulative chance, then `lo + (f − band start) / chance × (hi − lo)`, rounded like the multipliers |

The bubble thrown at (its kind and multiplier) is the player's choice and is kept in the snapshot; the verifier redraws the float and settles it again. Rounds resolve in the browser (no backend endpoint yet), like Jade and Stellar Rush, so the definition is marked `isDemo`.

## Art

All images come from `src/assets/games/bubble-shooter/images` through `assets.ts`:

| File | Use |
|---|---|
| `bubble-green.svg`, `bubble-amber.svg`, `bubble-blue.svg`, `bubble-purple.svg` | The four bubble colours |
| `mystery-bubble.png`, `jackpot-bubble.png` | The ??? bubble and the gift |
| `stone-wall-left.svg`, `stone-wall-right.svg` | The walls either side of the shaft; on the stage they (with the shaft and their red glow) run its whole height, top to bottom (`.bs-scene.is-stage`, placed against the stage, whose content is static and edge to edge) |
| `wall-glow-left.svg`, `wall-glow-right.svg` | Red light off the walls, shown while the croc is angry |
| `crocodile-body.png`, `crocodile-head.png`, `crocodile-leg-back.png`, `crocodile-leg-front.png`, `crocodile-arm-left.png`, `crocodile-arm-right.png`, `crocodile-fist-lower.png`, `crocodile-fist-upper.png`, `crocodile-axe.png` | The croc, cut out of its picture and split into layers on one 520 × 409 canvas (stacked at rest they are the picture). The body keeps the lower jaw, chest and tail; the head is the upper jaw with its teeth, the eyes and the top of the head; each leg is cut below the hip. `CROC_ART` has its points (feet, jaw hinge and mouth line, nostrils, hips, blade, axe centre, face, eyes) and `CROC_RIG` the arm rig |

Sounds come from `src/assets/games/bubble-shooter/sounds` (`hooks/useSound.ts`): `axe` as the swing starts (once the axe is up), `bom` as a bubble bursts and `win` just after it (`bigwin` instead for the jackpot, with its popup, or a pop of 10X or more), `lose` when the bubble holds, `rebound` as the new axe lands in the croc's hand, and `crazy` once as the croc gets angry (faded out as the fire dies). Each keys off one change in the store, so a re-render never repeats one; they stop with the sound toggle and on leaving the game.
| `crocodile-sprites.png` | Sprite atlas the burst dots come from (`BURST_DROPS`) |

The croc is its picture, a little smaller than a bubble, placed by its feet in its hole and mirrored about them when it faces left (turning flips it through edge-on). It breathes gently at rest.

**The throw** (`paceOf` in `utils/timing.ts`, `utils/crocRig.ts`): the fists and the axe they grip turn as one about a pivot between the hands, and each forearm turns from its shoulder and stretches to stay on its wrist, so the axe moves with the hands while it holds it. The croc turns to face the bubble and brings the axe up (ready). It always throws from its own spot, feet planted and legs still: it never jumps, steps or climbs to hit a bubble, beside it or above it, and only its arms and upper body move (turning about its feet). It pulls the axe back over its shoulder as it leans back (windup, easing out) and throws it (`axe` whooshes): at the top of the wind-up the axe leaves its hands (`--bs-release`; its own axe layer hides) and its arms whip through after it as it leans in. The axe (`ThrownAxe` in `components/BubbleBoard.tsx`) flies at the bubble along a slight arc, spinning once forwards (strike), and bites in just inside the rim (`EMBED`), its blade pointing at the bubble's middle and its handle sticking out back towards the croc (`axeStuckAt`); the bubble jolts (`bs-struck`) and the axe quivers there (stick) while the croc watches, mouth open, until the result and its sounds arrive (impact). Then it settles back into its idle pose on the same spot.
- **Pop:** a white starburst flash, the board jolts, the bubble squashes and bursts into a ring of dots of its colour, the axe flies back out of it into the croc's hand, spinning back (`AXE_RETURN_MS`), and the croc wiggles with glee on the spot. Only once the burst has finished (`burst`) does it walk into the hole, beside it or above it (`move`, 800 ms: four short waddling steps, front foot first, each foot lifting and swinging forwards in a little arc from the hip and sliding back under the body once planted; the body leans into the walk, rises as each foot swings and settles with a slight squash as it sets down, rocking from foot to foot, and the axe bobs with every step; the move eases in and out); it never jumps there.
- **The bubble holds:** it knocks the axe off: the axe flies backwards and up from where it was stuck, spinning, and falls under gravity to land one row below the croc (on the bubbles there, or the floor from the bottom row; it never touches the grid), bounces, lies there and fades. The croc flinches on its spot with a startled "!" (on its second miss in a row it gets cross instead: a stamp of its foot, a scowl and a snort of steam, but no red), and a new axe flies in, spinning, and lands in its hand (`rebound`) as it is ready to throw again.

**Angry** (three misses in a row, `ANGRY_AFTER_MISSES`, and only then): once it has got over the miss it is angry for exactly `ANGRY_MS` (5 s). Its new axe flies into its hand as the fit of fury starts, as after any miss, and until it calms down it chops at the fast pace (`FAST_PACE`: a quicker, harder swing that winds up further, a brisker walk into the hole and a shorter recovery), fire or no fire. Misses while it is angry start no new fit. Its anger shows only in its face, with nothing floating round its head (no marks, no steam, and the "!" is hidden): it turns bright red all over, lids come down over its eyes, the brows drop into a V and it snarls with its teeth bared. It opens with a fit of fury (`FURY_MS`): it rears back as it throws its jaws wide open (the head turns back about the jaw hinge, showing its mouth, tongue and teeth), fire pours out from between them as it lunges and trembles, and the jaws close to a snarl as the fire dies. The fire has a layer of its own (`bs-croc-fury`) and its own hold on the jaws, so the croc can swing, leap and walk right through it, with its axe in view on its normal path, without either one cutting the other short. For the rest of the anger it growls, snapping its jaws on its bared teeth, and between chops it heaves with heavy breaths and shudders with rage. The walls turn red with a pulsing red glow off their inner edges, and `crazy` plays once. Then it calms down over `CALM_MS` (the red fades from its face and the walls, the lids and brows lift, the jaws close, it breathes gently again) and its misses count from 0 again. The pace is only for show: the odds of every chop are the same. The jackpot and mystery bubbles float gently up and down.

**The jackpot** (popping the gift; it plays for `JACKPOT_MS`, then a new map is dealt): a golden flash, two rings of light and a spray of gold stars burst from the gift as it pops, with the `bom` sound. The croc throws its axe into it from its spot; as the gift bursts the axe flies back into its hand and, once the burst is done, it walks up into the gift's hole with it. There (the `CELEBRATE_MS` clock, from `CELEBRATE_AT`) its feet stay on the ground: the axe drops out of its hand and a big gift box (`GIFT_SCALE`) pops into its hands in its place, held to its chest (`GIFT_HOLD` in `utils/crocRig.ts`), with a glad squash and a joyful face (star-lit eyes, blush, a grin). It bobs a little, crouches and tosses the gift up over its head (from 30%), its right hand going half way up with the throw (`RAISE`), stretching up and leaning back with its mouth wide open as it watches the gift fly; the gift hangs at the top while golden confetti bursts out over its head and flutters down the wall, with gold sparkles round it, then falls back into its hands (54%) with a squash and a wobble, and it rocks happily, hugging it, until the new map. Then the gift goes and the new map's croc, axe in hand, comes in from the top of the game and glides down into its starting gap (`CROC_ENTER_MS`). The body runs in CSS (`bs-jackpot-cheer`, `bs-gift-life`, `bs-joy-face`) and the toss, raise and jaws in the croc's rig, all on the same clock. The win popup (below) comes in gold in the middle of the game as the blade lands, and stays for the whole jackpot; `bigwin` plays `BIGWIN_SOUND_AFTER_MS` after the burst (the win is credited once, when the blade lands). With reduced motion only the popup shows.

**The win popup** shows only when a mystery bubble or the gift bursts: it is the stage's own result card (`StageResultToast`, the one every game uses, in the frame's theme), placed in the middle of the game (`placement="center"`), with the label ("Jackpot!" or "Mystery reward"), the amount actually paid (`+$…`) and the multiplier and bet. The jackpot's is gold and stays for the whole jackpot; a mystery reward's is gold when it pays 2x or more, green when it pays more than the bet and plain otherwise (a reward can be below the bet: it shows what was paid), and goes after `MYSTERY_POPUP_MS` or as the next chop starts. Plain pops and misses show no popup (the result chips and history have every chop), and there is no line over the wall.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `BubbleShooterContent.tsx` | Sound hook, skin styles, frame |
| `components/BubbleBoard.tsx` | The wall, the croc and its chop, bursts, the lost axes, the jackpot burst and confetti (store-free; also used by the thumbnail) |
| `components/Crocodile.tsx` | The layered croc: swing rig, walking legs, jaws (the head turns back to open them: mouth, tongue, teeth), moods (idle, chop, happy, miss, jackpot), cross (scowl, steam, stamp), anger (red face, lids, brows, growl with bared teeth) and the fit of fury (fire from its open jaws, chopping right through it), and the joyful face, raised arm and gift box |
| `utils/crocRig.ts` | The rig: swing and lean angles, where a picture point is on the board, the forearm transforms, the gift raise |
| `components/Sprite.tsx` | One rect of the sprite atlas (the burst dots) |
| `components/BubbleShooterStage.tsx` | Walls, board, the win popup for the jackpot and mystery rewards (the stage's result card, centred); the status pill (Ready, Chopping, Angry, New map, Jackpot) |
| `components/BubbleShooterControls.tsx` | Bet, difficulty, Change map, Random Bet (no tabs) |
| `store/bubbleShooterStore.ts` | Map, croc position, throws, new maps (the croc's entrance) |
| `utils/bubbleShooter.ts` | Board geometry, difficulties, maps, odds, throw settlement |
| `utils/timing.ts` | Throw timings shared by the store and the board |
| `fair/` | Verifier registration and the static throw frame |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts`, `skin.css`, `assets.ts` | Standard contract files |

## Skin hooks

Tokens: `--g-bs-well` (the shaft) and `--g-bs-reach` (glow of a hovered bubble). Listed in `theme.ts` as `BUBBLE_SHOOTER_SKIN_HOOKS`.
