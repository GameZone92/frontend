# Provably fair kit (`core/fair`)

Every game's round-history table ends with a **Verify** column that shows a
short bet id (e.g. `Cfr8DsM7`). Clicking it opens the bet details dialog:

1. the money line (bet, multiplier, payout) and who placed it,
2. the round drawn again as **one static frame** by the game's own pieces, in the **flat** skin,
3. the **provably fair section**, which follows the commit-reveal rule:
   - while the bet's seed pair is **active**, its server seed is secret. The
     section shows the committed seeds (client seed, nonce, hashed server seed),
     the note *"To verify this bet, you first need to rotate your seed pair."*
     and a **Rotate** button;
   - once the pair is **rotated**, its server seed is public and the section
     switches to the **Seeds** tab (client seed, revealed server seed, hashed
     server seed, nonce, bets made with the pair) and the **Verify** tab (game,
     client seed, server seed, nonce). Filling the seeds replays the round, draws
     it **under the original frame** and checks the server seed against the
     hash committed before the bet (*Matches the round* / *Does not match*);
   - a server round whose API disclosed no seeds says it cannot be verified.

Everything lives inside `src/games` (no host imports), so it ships with the games.
The host's `/provably-fair` page can reuse the same pieces (`FairVerifyTab`,
`FairResultFrame`, `useFairSeedStore`, `useFairGames`).

## Files

| File | Role |
| --- | --- |
| `hash.ts` | synchronous SHA-256 / HMAC-SHA256 (games resolve rounds inside sync store actions) |
| `engine.ts` | `createFairRandom(seeds)`: the float stream of a round; `hashServerSeed`, `shuffleWith` |
| `seedStore.ts` | public half of the **local** seed authority: client seed, hashed active / next server seeds, nonce, rotated pairs (with revealed seeds), `rotate()`; persisted as `winpeer_provably_fair_seeds` |
| `localSecrets.ts` | secret half of the local authority: raw active / next server seeds, in their own key (`winpeer-fair-server-secrets`), handed only to `beginFairRound` and to rotation |
| `remoteSeeds.ts` | **server** authority: `serverSeedsOf(payload)` reads disclosed seeds from API payloads; `rotateServerSeedPair()` / `fetchRevealedServerSeed(hash)` call the seed endpoints |
| `activeRounds.ts` | rounds started but not settled, per game: blocks rotation and hides their history rows |
| `roundStore.ts` | snapshots of the last 300 rounds by round id; persisted as `winpeer-fair-rounds` |
| `record.ts` | `beginFairRound(gameId)` (marks the round active, claims a nonce, returns the seeded `random`), `beginServerFairRound(gameId, id)`, `recordFairRound()` (ends the round, stores the snapshot, POSTs it), `abandonFairRound()`, `snapshotForRow()` |
| `registry.ts` | `registerFairGame()` / `useFairGames()`: the games the verifier knows |
| `betId.ts` | `shortBetId(id)`: 8-char base-62 id derived from the round id |
| `components/` | `VerifyBetCell`, `fairVerifyColumn`, `ProvablyFairModal`, `FairResultFrame`, `FairSeedPanel` (pre-rotation), `FairSeedsTab`, `FairVerifyTab` |

## Commit-reveal and rotation

A seed pair is a **client seed** (the player's) and a **server seed** (the
house's). Before any bet the house publishes only `SHA-256(serverSeed)`. Every
bet uses the next **nonce** of the pair. The server seed is revealed only when
the pair is **rotated**; from then on its bets can be replayed and the revealed
seed checked against the hash published before them. Revealing an active seed
would let the player compute every future outcome, which is why a bet cannot be
verified until its pair is rotated.

- **Next seed pre-committed.** The hash of the next server seed is published
  too (`nextHashedServerSeed`), so the player sees the commitment before choosing
  the next client seed.
- **No rotation mid-round.** `rotate()` is refused while any round is in
  progress (`activeRounds.ts`): an open mines game, a hi-lo run, a blackjack hand,
  a plinko ball in flight, a crash round you bet on, a roll still animating.
  Rotating then would reveal the seed of a round whose remaining outcome the
  player could still act on.
- **Rows only after settlement.** `RoundHistoryPanel` hides every row whose
  round is still in progress, and the blackjack / video poker history requests
  drop unsettled hands, so a bet can only be opened (and verified) once it is over.

**Local authority (demo, and games that always resolve in the browser: crash,
tower, scratch, plinko).** The browser plays the house: the raw seeds stay in
`localSecrets.ts`, out of the public store the UI reads. Anyone with devtools can
still read browser storage, so this proves the games are deterministic and
replayable, not that the house is honest. Real-money play needs the server
authority below.

**Server authority (signed-in rounds).** The backend owns the seeds. A round is
verifiable only if its API payload discloses them (read by `serverSeedsOf`); the
Rotate button calls the backend, then asks it for the revealed seed.

## The algorithm

```
block_k = HMAC_SHA256(key = serverSeed, msg = `${clientSeed}:${nonce}:${k}`)   k = 0, 1, 2 …
float_i = b0/256 + b1/256² + b2/256³ + b3/256⁴      (4 bytes per float, 8 floats per block)
```

A round pulls floats **in order** through `FairRandom` and its generator maps
them to the outcome. The generator is the game's own one (`generateRoll`,
`generateMines`, `freshDeck`, `simulateDrop`…), which now takes a `random`
argument, so verification and play cannot drift apart:

| Game | Floats consumed | Mapping |
| --- | --- | --- |
| Dice | 1 | `floor(f · 10000) / 100` |
| Limbo, Crash | 1 | `f < edge ? 1 : (1 - edge) / (1 - f)`, floored to cents |
| Wheel | 1 | `floor(f · segments)` |
| Double | 1 | `floor(f · 15)` |
| Mines | `mines` | each float picks one of the remaining cells |
| Keno | 10 | partial Fisher-Yates over 1..40 |
| Tower | 9 rows × tiles | Fisher-Yates per row, first `minesPerRow` are mines |
| Coin flip | 1 per flip | `f < 0.5` heads |
| Hi-Lo | 2 per card | rank then suit |
| Blackjack, Baccarat, Video poker | 51 | Fisher-Yates over a fresh deck, then the game's own dealing rules |
| Scratch | 1 + card build | prize roll, then the card layout |
| Plinko | release + one per peg bounce | the physics simulation itself (`simulateDrop`) |

Player decisions (picks, holds, hits, bets) are taken from the snapshot being
verified and replayed against the regenerated layout.

## Local rounds vs server rounds

- **Local (demo) rounds** draw every random number from `beginFairRound().random`,
  so the Verify tab reproduces them exactly from the seeds.
- **Server rounds**: only the **mines** and **double** APIs return the seed pair
  today (`server_seed_hash`/`gameHash`, `client_seed`, `nonce`; the server seed
  itself once the round is in their history). Every other API returns nothing
  seed-related, so its rounds are recorded with `seeds: null` and shown as not
  verifiable (they are never attributed to the local pair). Each store already
  passes its bet payload through `serverSeedsOf`, so a round becomes verifiable as
  soon as its API returns those fields. The server must also use the algorithm
  above (or the frontend's `verify` must be pointed at its algorithm) for the
  replay to match.

## Backend contract (dummy today)

Seed endpoints (`remoteSeeds.ts`), none implemented yet:

| Method | Path | Body / response |
| --- | --- | --- |
| `POST` | `/provably-fair/seeds/rotate` | body `{ clientSeed? }`; must refuse while the player has an active round |
| `GET` | `/provably-fair/seeds/:serverSeedHash` | `{ serverSeed }` once that pair is rotated, `{ serverSeed: null }` while active |

Bet payloads should carry `server_seed_hash`, `client_seed` and `nonce` (and
`server_seed` in history rows of rotated pairs).

`recordFairRound` POSTs every settled round to **`POST /provably-fair/rounds`**
when a user is signed in. The endpoint does not exist yet; failures are ignored.
Body = `FairRoundSnapshot` (`types.ts`):

```jsonc
{
  "id": "…",              // round / bet id as the game's API knows it
  "betId": "Cfr8DsM7",    // shortBetId(id)
  "gameId": "blackjack", "gameName": "Blackjack",
  "placedBy": "umarkhan222", "placedAt": 1791234567890,
  "bet": 10, "multiplier": 2, "payout": 20, "outcome": "win",
  "seeds": { "clientSeed": "…", "serverSeedHash": "…", "serverSeed": null, "nonce": 5, "source": "local" },
  "result": { /* game-specific payload, see <game>/fair/index.ts */ },
  "complete": true
}
```

The same snapshot is kept in `localStorage` so the dialog works offline and
after a reload. A history row whose round was played elsewhere is rebuilt from
the row itself; when the row lacks the full layout (older rounds of coin flip,
hi-lo, tower, scratch) the frame says so (`complete: false`).

## Verify tab

The Verify tab needs the **revealed** server seed (shown in the Seeds tab after
rotation). It hashes what was entered and compares it with the hash committed
before the bet; pasting the hash itself is reported as a mismatch. There is no
shortcut that turns an active hash into its seed.

## Adding a game

1. `<game>/fair/index.ts`: define the `result` payload, call `registerFairGame()`
   with a lazy `Frame`, `verify(random, base)` and `fingerprint(result)`, and
   export a `<game>RoundSnapshot(row)` built with `snapshotForRow`.
2. `<game>/fair/<Game>FairFrame.tsx`: the static picture, built from the game's
   stage pieces (export the store-free ones) and core primitives.
3. Give the generator a `random` parameter. In the store call
   `beginFairRound(gameId)` when a local round starts, `beginServerFairRound(gameId, id)`
   when the server accepts a bet (and on hydrate of an open round), and
   `recordFairRound({ …, seeds })` when any round settles: `fair.seeds` for local
   rounds, `serverSeedsOf(payload)` for server rounds.
4. Append `fairVerifyColumn(<game>RoundSnapshot)` to the history columns and
   `import './fair'` in the game's `index.ts`.
