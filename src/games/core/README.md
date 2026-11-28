# Games core kit

`src/games/core` is the portable base of every game. It has:

- **A platform adapter** (`platform/`). The games use it to reach the host app's wallet, account, demo mode, API client, sounds and sign-in dialog.
- **A games-only UI kit** (`ui/`). These are clones of the platform primitives, with variants that only the games use.
- **The Shuffle Originals frame** (`frame/`) plus **composites** (`composites/`) such as the bet field, play button, history table and stats.
- **Design tokens** (`styles/games.css`). These are the `--g-*` CSS variables, including a type scale that follows the host's scale when it has one and falls back to fixed sizes.
- **A skin layer** (`skin/`, `skins/`, `styles/depth.css`). One attribute switches the whole look of every game (3D, flat 2D, cartoon …) and every piece of art can be swapped. See **Skins** below and `skins/SKINNING.md`.

Nothing in `src/games` imports host code: no `@shared/*`, `@/services`, `@landing/*` or `@games/*` aliases. Everything is a relative import.

## Moving games to another project

1. Copy `src/games/core` and the game folders you want, for example `src/games/dice`. To take the whole catalogue, copy all of `src/games`.
2. Make sure the host has:
   - React 18+
   - `zustand`
   - `framer-motion`
   - `class-variance-authority`
   - `clsx`
   - `tailwind-merge`
   - **Tailwind CSS v4**, with the game folders inside its `@source` scan
3. Configure the platform once, before the first game renders:

```ts
import { configureGamesPlatform } from './games/core/platform';

configureGamesPlatform({
  wallet:  { getBalance, deduct, credit, subscribe },
  session: { hasUser, isAuthed, getUserBalance, setUserBalance, refreshUser, subscribe },
  demo:    { isEnabled, subscribe },
  api:     { get: (url) => http.get(url), post: (url, body) => http.post(url, body) },
  sound:   { isEnabled, toggle, chirp, boom, subscribe },
  ui:      { AuthPrompt: MySignInDialog },
});
```

   This app's binding is in `src/app/gamesPlatform.ts`, and `src/main.tsx` imports it before `App`.

4. Render a game with `<dice.Content />`. Each `index.ts` exports a `GameDefinition`; see `core/types.ts`.

## Skins

Every game can change look without any code change: set one attribute and the games re-skin themselves.

```tsx
import { setGameSkin } from './games/core';

setGameSkin('flat');        // <html data-g-skin="flat">   minimal 2D (also the default)
setGameSkin('cartoon');     // bright palette, outlines, textures, cartoon art
setGameSkin('platform');    // the 3D look in the platform design-system colours only
setGameSkin('stake');       // flat Stake-Originals-style tiles, platform colours only
setGameSkin('shuffle');     // the Shuffle Originals board look, platform colours, panels untouched
setGameSkin('depth');       // the 3D look (extruded tiles, gloss, scenes)
setGameSkin(null);          // back to the default flat look
// or per game: <GameFrame skin="cartoon" … />
```

- **Skins are separate files** in `core/skins/` (`depth.css`, `flat.css`, `cartoon.css`, `cartoon.assets.tsx`, `platform.css`, `stake.css`, `shuffle.css`, `shuffle.assets.tsx`). A skin is only CSS variables (palette, depth dials, outlines, textures) plus optional art. Start from `skins/_template.css`.
- **Every depth effect is a variable**, so a skin can turn extrusion, shadows, gloss, glow, perspective and the 3D scene on or off (`--g-edge-scale`, `--g-shadow`, `--g-gloss`, `--g-glow`, `--g-tilt`, `--g-bd-opacity` …).
- **Textures**: `--g-tex-stage`, `--g-tex-tile`, `--g-tex-surface`, `--g-tex-button`, `--g-tex-card-back`, `--g-tex-felt`, `--g-tex-foil` …
- **Art slots**: gems, bombs, coins, card backs, dice faces, symbols, pointers, balls … are rendered through `<GameAsset slot="…">`. A skin (or the host) supplies an image URL, element or component; with none supplied the built-in design is used. Each game lists its slots in its README (**Skin hooks**).
- **Host override**: `<GameAssetsProvider assets={{ 'game-logo': '/logo.svg' }}>` wins over any skin.
- Everything falls back to the default look, so a project that never sets a skin looks exactly as before.

The full guide, the variable catalogue and the rules for writing game code that stays skinnable are in `skins/SKINNING.md`.

### Theming

`games.css` defines every `--g-*` token on `:root`. Each one falls back to the host token if the host has it (for example `--g-primary: var(--primary, …)`), and then to a built-in default.

To re-skin one game, edit its `theme.ts`. It returns a `GameTheme` map of `--g-*` overrides, which `GameFrame` applies to that game's root, and dialogs pick them up too.

Main tokens:

| Token | Use |
| --- | --- |
| `--g-bg` | darkest background |
| `--g-stage` | stage background |
| `--g-surface` | frame and controls background |
| `--g-surface-2` | raised tiles |
| `--g-surface-3` | hover and active fills |
| `--g-input` | input fill |
| `--g-border` | borders |
| `--g-fg` | main text |
| `--g-muted` | secondary text |
| `--g-primary`, `--g-primary-hover` | bet button (violet) |
| `--g-success` | win |
| `--g-danger` | loss |
| `--g-gold` | cash-out |
| `--g-info` | in-progress |
| `--g-pink`, `--g-violet` | extra art colours |
| `--g-accent` | per-game accent: stage art, scenes, highlights |
| `--g-control-accent` | controls column accent, the same in every game (defaults to `--g-primary`): slider fill, chip / action hover and selected, toggle |
| `--g-font-heading`, `--g-font-body` | fonts |
| `--g-radius`, `--g-radius-lg` | corner radii |
| `--g-controls-width` | width of the controls column |
| `--g-frame-max` | max width of a game frame |
| `--g-z-modal` | z-index of dialogs (falls back to the host's `--z-modal`, then 9999) |

`--g-stage` and `--g-input` are derived from `--g-bg` / `--g-surface`, so they follow the host's surface colours; override them in a game's `theme.ts` for a different stage tone.

In class names, use the Tailwind v4 variable syntax: `bg-(--g-surface)`, `text-(--g-muted)`, `border-(--g-border)`, `bg-(--g-success)/15`, `font-(family-name:--g-font-heading)`. Do not use host palette classes (`accent-*`, `bg-bg-*`, `text-muted`, `glass`, `shadow-glow`, `font-mono`). Raw hex is acceptable only inside illustrations (thumbnails, card art).

## Anatomy of a game

```
<game>/
  index.ts            GameDefinition (Content is lazy)
  <Game>Content.tsx   thin: sound hook + auth hydration, renders <GameFrame/>
  theme.ts            GameTheme for this game's frame
  rules.ts, history.ts, types.ts, store/, utils/, hooks/useSound.ts
  components/
    <Game>Frame.tsx     composes GameFrame + FrameControls + FrameStage + FrameFooter + GameInfoTabs
    <Game>Controls.tsx  controls column content (was <Game>Panel)
    <Game>Stage.tsx     stage content plus a <Game>Status pill (was <Game>Board)
    <Game>Stats.tsx     <StatsPanel> of <StatTile>s
    <Game>History.tsx   <Game>Recent (RecentResults), <Game>HistorySummary, <Game>History (RoundHistoryPanel)
```

`dice/` is the reference implementation. The 3D look of the stages (tiles, coin, die, chips, backdrops, tilt) is documented in `DEPTH.md`.

### Frame

```tsx
<GameFrame gameId="dice" theme={DICE_THEME}
  controls={<FrameControls><DiceControls /></FrameControls>}
  stage={<FrameStage topLeft={<DiceStatus />} topRight={<DiceRecent />}><DiceStage /></FrameStage>}
  footer={<FrameFooter title="Dice" rules={DICE_RULES} sound />}
  below={<GameInfoTabs aside={<DiceHistorySummary />} tabs={[
    { id: 'history', label: 'My Bets', content: <DiceHistory /> },
    { id: 'stats', label: 'Stats', content: <DiceStats /> },
  ]} />}
/>
```

- **All Bets tab:** `GameInfoTabs` adds an "All Bets" tab after `history` (My Bets) on its own: the player's rounds from every game, rendered by the host's `ui.AllBets` (see `app/gamesPlatform.ts`). Don't list it in `tabs`; pass `allBets={false}` to leave it out.
- **Gutters:** `GameFrame` fills its container (max `--g-frame-max`, centred) and adds no side padding; the host page supplies the gutters. Here that is the site layout's `.main-content`.
- **Breakpoints:** `GameFrame` is a size container (`game`), so layouts follow the frame's width, not the viewport (the site's docked chat can narrow it on desktop). Use `frame-sm:` / `frame-max-sm:` / `frame-md:` / `frame-max-md:` instead of `sm:` / `md:`, and `frame-wide:` for anything tied to the controls sitting beside the stage. `GameModal` and the provably-fair page's result view are `game` containers too. For sizes computed in JS use `useCompactStage()`.
- **Mobile layout:** the stage comes first and the controls follow. `PlayButton` moves to the top of the controls on mobile (`mobileFirst`).
- **Manual / Auto tabs:** pass `tabs`, `tab` and `onTabChange` to `FrameControls`, and switch the children yourself. Only add tabs when the game really has auto behaviour.
- **Games without sound:** pass `sound={false}` to `FrameFooter`.

### Controls

Render the controls as a flat list of children inside `FrameControls`, which stacks them with a gap:

- `BetAmountField`: input, ½, 2× and quick amounts.
- `GameSegmented`: risk, mode or difficulty selector.
- `GameInput` (`compact` for inline numbers) and `GameSlider`.
- `ProfitOnWinField`, where it makes sense.
- `PlayButton`: handles the sign-in prompt, busy and disabled states. Use `variant="cashout"` for cash-out.
- `FormNote`: "Insufficient balance" or the store error.

### Stage

The stage content goes inside `FrameStage`, which is already a centred flex column with padding.

- **Status pill:** put it in `topLeft` using `StageStatus` (tones `neutral | info | win | loss | gold | accent`, plus `live`).
- **Latest results:** put the chips in `topRight` using `RecentResults`. Chips are `GameTag variant="result"` with tone `win | loss | neutral | gold`.
- **Result card:** use `StageResultToast`, which positions itself at the top right of the stage content.
- **Big values:** use `GameHeading variant="stage-value"` or `result`.
- **Helper copy:** use `GameParagraph variant="hint"`.

### History and stats

- `RoundHistoryPanel` takes `columns` and paginates in one of two ways:
  - **Client-side:** pass `rows`, plus an optional `pageSize` (default 8).
  - **From the server:** pass `fetchPage(pageIndex)` (a module-level function), plus `refreshKey`. When `useHasUser()` is false (demo mode), fall back to the local `rows` so no API call is made while signed out.
- `StatsPanel` takes `live` and `columns`, and holds `StatTile`s (label, value, tone, hint).

### Sound

`useGameSound(store, detect)`, where `detect(prev, next)` returns `{ chirp: multiplier }`, `{ boom: true }` or `null`.
