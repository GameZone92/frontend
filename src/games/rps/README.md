# Rock Paper Scissors

Beat the dealer's hand to double up, throw again on a draw, cash out any time.

## How it plays

Pick **rock**, **paper** or **scissors** (picking a hand while idle places the bet). The dealer's card turns over: a **win** raises the multiplier, a **draw** changes nothing and you throw again, a **loss** ends the run. Cash out any time after the first win. The run cashes out on its own at 10 wins.

## Backend

Signed-in runs are settled by the backend (`backend/src/games/rps`, routes under `/api/rps`): `POST /bet` debits the stake and opens a game, `POST /play` resolves one throw, `POST /cashout` pays out, `GET /active` restores a run in progress on load, `GET /history` pages the ledger. The dealer's card stays face down until `/play` answers, then turns over. Demo sessions resolve the run locally from the provably fair pair and keep their own history.

## Math

- Each throw is 1/3 win, 1/3 draw, 1/3 loss, so a run is won half the time once draws are set aside.
- Multiplier after `n` wins: `floor(0.98 × 2^n)` to the cent (1.96x, 3.92x, 7.84x … 1003.52x), as on the backend.
- **RTP 98%**: the 2% edge is taken on the first win only.
- Provably fair: one float per throw (draws included) picks the dealer's hand (`floor(f · 3)` over rock, paper, scissors). The player's moves are replayed from the snapshot.

## Files

| File | Purpose |
|---|---|
| `index.ts` | Registration entry |
| `RpsContent.tsx` | Sound hook + reset on sign-out, renders the frame |
| `components/RpsFrame.tsx` | GameFrame composition |
| `components/RpsStage.tsx` | Throw track (opponent card · multiplier · player card), move buttons, status pill |
| `components/RpsCard.tsx` | Store-free card face, back, flip and multiplier pill (shared with the fair frame) |
| `components/RpsHand.tsx` | Hand art, through the `rps-hand-*` slots |
| `components/RpsControls.tsx`, `RpsStats.tsx`, `RpsHistory.tsx`, `RpsThumbnail.tsx` | Standard panels |
| `api.ts` | Backend calls and response types |
| `store/rpsStore.ts` | Run state, reveal timing, settlement (server runs and demo runs) |
| `utils/rps.ts` | Outcomes, multiplier ladder, seeded dealer hand |
| `fair/` | Provably-fair registration and static frame |
| `skin.css` | Hand, card, slot and tray materials |
| `rules.ts`, `history.ts`, `types.ts`, `theme.ts` | Standard contract files |

## Install

```ts
import { rpsGame } from './rps';
export const games = [rpsGame /* ... */];
```

## Skin hooks

Restyle this game without touching its code (see `core/skins/SKINNING.md`); the lists are exported from `theme.ts` as `RPS_SKIN_HOOKS`.

| Slot | Art | Notes |
|---|---|---|
| `rps-hand-rock`, `rps-hand-paper`, `rps-hand-scissors` | square (e.g. 96x96) | hand on cards and move buttons; data `{ move, side }` with `side` = `player` \| `opponent` |
| `card-back` | 5:7 (e.g. 500x700) | the dealer's face-down card; shared with the card games |

Variables: `--g-rps-player-hi --g-rps-player-lo` (player hand, default gold), `--g-rps-opponent-hi --g-rps-opponent-lo` (dealer hand, default fg / muted), `--g-rps-hand-ink`, `--g-rps-card` (card face, default `--g-surface-2`), `--g-perspective` (the dealer's card always turns over; `--g-flip-mode` is ignored), textures `--g-tex-tile --g-tex-surface --g-tex-card-back`, plus the shared dials.
