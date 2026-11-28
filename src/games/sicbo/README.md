# Sic Bo

Three dice, one shared table — back small or big, the totals, faces and combinations alongside the other players.

## How it plays

Rounds run on a loop while the game is on screen: the board opens for 12 s (countdown to the tenth over a bar), then the roll takes 2.6 s. The shaker in the middle of the board (three ivory dice on a felt bed in a gold dish, under a glass dome) jerks up, shakes side to side less and less and slams down (`SHAKE_S`). Inside, the dice are real cubes: they bounce lower and lower under the dome, tumbling, and land on the result one after another (`DIE_LANDS_S`), the faces other than the result falling into shade. Then the dome lifts clean off, a ring of light runs over the felt, the dice glow green for small, red for big or gold for a triple, and the spots that paid light up for 5 s before the dome drops back on and the next round opens. Set an amount, then click a spot to stake it there (click again to add more; a click on its chip takes the amount back off, down to nothing; right-click takes all of the spot's stake back; **Clear** takes everything back). Stakes leave the wallet as they go on the board and don't carry over to the next round.

Everyone at the table bets on the same roll. While the board is open, other players sit down and place their bets: the badge on a spot's top edge is what they have on it, and the panel beside the frame lists every player (you first) with their spots and their stake, then, once the round settles, their profit, with the round's biggest winner in its header ("… took it all!").

Leaving the game closes the loop: bets on an open board are refunded, a roll in progress settles at once. Switching demo mode voids your bets on the board (they came out of the other wallet).

Layout: stage over the amount, with the table's bets beside them (the frame's `aside`). The stage has the latest totals top left (small in green, big in red, a triple in gold) and a button top right listing the last 12 rolls with the small / big / triple split of the last 40. On the board, triples and doubles of 1–3 and of 4–6 flank the shaker, then the 15 combinations, the 14 totals (4–10 small over 11–17 big), the six faces and the five main bets: Small, Odd, Any Triple, Even, Big. Under 720 px the shaker goes over the triples and doubles, and the combinations take three rows of five.

The player's own result pops up over the dome for 2.2 s and stays beside the countdown: what the round paid with the stake included, or the stake lost when nothing paid. A round that paid less than went in reads "Returned", not "You won".

Sound: the platform's chirp as the shaker goes, then a chirp on a win or stake back and a boom on a loss. Nothing plays for the outcome of a round without a stake.

## The other players

There's no Sic Bo room on the server yet, so `services/sicboTable.ts` seats the table with simulated players: 4–10 a round, one to four bets each, weighted towards the even-money spots, spread over the betting window. They're only seated **in demo play, or where the environment sets `features.enableBots`** (development and staging do; production doesn't). A signed-in player on production sees only their own bets until a live room feeds the table.

To plug in a live room, call the store's `addTableBet({ playerId, name, key, amount })` for each bet the room broadcasts during the betting window, instead of (or as well as) `seatTable`'s timers. Settlement already pays every seated player from the same dice. With a server room the dice and the payouts should come from the server too (see `double/` for the socket pattern).

## Math

`1:10` pays 10 for every 1 staked and the stake comes back, so it returns 11×. Exact odds over all 216 rolls:

| Bet | Spots | Wins when | Pays | Chance | RTP |
|---|---|---|---|---|---|
| Small / Big | 2 | total 4–10 / 11–17, not a triple | 1:1 | 48.61% | 97.22% |
| Odd / Even | 2 | odd / even total, not a triple | 1:1 | 48.61% | 97.22% |
| Any Triple | 1 | all three dice match | 1:30 | 2.78% | 86.11% |
| Triple | 6 | all three dice show the face | 1:180 | 0.46% | 83.80% |
| Double | 6 | at least two dice show the face | 1:10 | 7.41% | 81.48% |
| Total 4 / 17 | 2 | the dice add up to it | 1:60 | 1.39% | 84.72% |
| Total 5 / 16 | 2 | | 1:30 | 2.78% | 86.11% |
| Total 6 / 15 | 2 | | 1:18 | 4.63% | 87.96% |
| Total 7 / 14 | 2 | | 1:12 | 6.94% | 90.28% |
| Total 8 / 13 | 2 | | 1:8 | 9.72% | 87.50% |
| Total 9 / 12 | 2 | | 1:6 | 11.57% | 81.02% |
| Total 10 / 11 | 2 | | 1:6 | 12.50% | 87.50% |
| Combination | 15 | both faces show | 1:5 | 13.89% | 83.33% |
| Single | 6 | one / two / three dice show the face | 1:1 / 1:2 / 1:15.7 | 42.13% | 98.01% |

A total pays on a triple too (three 3s pay Total 9); Small, Big, Odd and Even don't. A round draws three floats from the seeded source, one per die (`utils/sicbo.ts → drawDice`), so the verifier replays it exactly. Payouts are rounded to the cent, per spot and then in total. All of the paytable is `PAYS` in that file.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry (demo game: local wallet, no server) |
| `SicBoContent.tsx` | Sound hook; starts the round loop on mount, stops it on unmount |
| `components/SicBoFrame.tsx` | `GameFrame` with `layout="stacked"` (controls under the stage) and the players panel as `aside` |
| `components/SicBoStage.tsx` | Recent totals and the roll list (stage header), the board around the shaker, countdown, result |
| `components/SicBoShaker.tsx` | The shaker: gold dish and felt (`BaseArt`), glass dome (`DomeArt`), three `Die3D` cubes (`ShakerDie`); the shake, the bounces and tumble, the dome's lift; pops the player's tally (`Tally`) |
| `components/DieFace.tsx` | A flat die face as plain SVG (`board` or `ivory`) and `DiceRow`, for the board, panels, history and verifier |
| `utils/pips.ts` | Pip layout shared by the flat faces and the cubes (red pips on the 1 and 4) |
| `components/sicbo.css` | The stage's materials: spots, chips, pool badges, groups, shaker, countdown |
| `components/SicBoPlayers.tsx` | The table's bets this round: player, spots, stake then profit, top winner |
| `components/SicBoControls.tsx` | The amount each click on the board stakes |
| `services/sicboTable.ts` | The simulated players and when they're seated (`tableHasBots`, `planTable`) |
| `store/sicboStore.ts` | Round loop, your bets, the table, wallet, settlement, history |
| `utils/sicbo.ts` | Faces, the board's spots, the paytable, the draw, settlement, labels |
| `utils/format.ts` | `compactMoney` for chips and badges |
| `fair/` | Provably-fair registration and the verifier's picture of a round |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `SICBO_SKIN_HOOKS`.

Variables: `--g-sicbo-small` and `--g-sicbo-big` (the two sides of the board, the recent totals, the main bets and the glow on the dice), `--g-sicbo-pip-red` (the red pips), `--g-sicbo-felt` (the shaker's felt bed), `--g-die` (the ivory dice), plus the shared dials; the shaker's dish, rim and knob are `--g-gold`. `--g-accent` (the platform violet) tints the countdown bar, your stakes on the board and the amount hint; `--g-gold` the payouts on the groups and triples in the recent totals; `--g-success` the spots that paid. The stage turns the depth dials on for itself (`--g-shadow`, `--g-gloss`, `--g-light`, `--g-deco-display` on `.sb-stage`).
