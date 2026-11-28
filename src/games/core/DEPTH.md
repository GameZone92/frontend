# Depth: the 3D design language of the games

The frame (controls, footer, tabs) is flat. The **stage**, where the game happens, is where depth lives.
The goal is a polished, tactile "originals" look: objects with a visible thickness, lit from the top-left, resting on a scene with its own light and floor.
It stays inside the platform design system: only `--g-*` tokens and their `color-mix` derivatives, with violet as the brand accent. Do not use raw hex or new palettes. Raw colour is allowed only inside illustration art, for example card faces and bomb metal.

## Principles

1. **One light source: top-left.** Highlights sit on the top and left edges, and shadows fall down and to the right. Every object follows this, so scenes read as one world.
2. **Thickness over blur.** Objects get a hard extruded edge (`--tile-edge`) plus a soft ground shadow. Do not use glow as a substitute for depth. Glow is only for state: win (success), loss (danger), live (info).
3. **Scene, not background.** Each stage chooses a backdrop (`spotlight`, `felt`, `floor` or `void` via `<FrameStage backdrop>`). Backdrops are tinted by the game's `--g-accent`, which is set in its `theme.ts`.
4. **Hierarchy.** There is one hero element, such as the multiplier, the coin, the wheel or the hand. It is large and centred on the vertical axis of the stage, and everything else supports it.
5. **Alignment and proportion.**
   - Use an 8px rhythm.
   - Centre the hero on the stage's vertical axis and keep the same gutters left and right.
   - Boards use ratios of 1:1, 4:3 or 16:9 and never touch the stage edges (≥ 24px margin).
   - Related controls share baselines and radii.
   - Radii are 8px (small), 12px (tile), 16px (panel) and full (pills, chips).
6. **Motion has weight.** Use springs or ease-out for objects landing, and anticipate with a short lift before a flip or drop. Result states settle in 250–450ms.
7. **State is legible.** Idle, hover, pressed, sunk (revealed), dim (inactive), win and loss must be distinguishable at a glance, without reading text.
8. **Performance.**
   - Animate `transform` and `opacity` only.
   - No `filter: blur` or `backdrop-filter` on animated or repeated elements. The glass utility is for static cards.
   - A board of 25 to 40 tiles must stay at 60fps.
   - Canvas games keep their frame loop intact.
9. **Accessibility.** Respect `prefers-reduced-motion`: Tilt3D already does, and loops should too. Interactive objects stay real `<button>`s with labels. Text contrast stays AA.

## Building blocks (`import … from '../../core'`)

| Piece | Use |
| --- | --- |
| `Tile3D` | extruded tile or button (mines, keno, tower, double, scratch cells). `tone`, `state="idle|pressed|sunk|dim"`, `lift`, `radius`. `as="div"` for non-buttons. |
| `Coin3D` | thick coin with a visible rim. Drive it with `rotateX` and `transition`, or pass full `animate` keyframes. |
| `Die3D`, `DIE_REST` | cube die with pips or custom face content. |
| `Chip3D`, `ChipStack` | games chips and stacks. |
| `Orb3D` | shaded sphere (plinko balls and pegs, markers). |
| `Gem3D`, `Bomb3D` | faceted gem and fused bomb SVGs. |
| `StageBackdrop` / `FrameStage backdrop=` | the scene behind the board. |
| `Tilt3D`, `GroundShadow` | pointer parallax wrapper and the soft shadow under floating objects. |
| `PlayingCardFace` / `PlayingCardBack` | cards, with a 3D flip. |
| `.g-extrude`, `.g-glow-text`, `.g-glass`, `.g-orb`, `.g-chip3d` | CSS utilities from `styles/depth.css` for text and surfaces. |
| `StageStatus`, `StageResultToast`, `RecentResults`, `GameHeading variant="stage-value"` | the existing stage furniture. Keep them. |

Reference implementation: `dice/components/DiceStage.tsx` (extruded number, recessed rail, handle built from `Tile3D`, tumbling `Die3D`, glass readouts).

## When a game needs a piece that doesn't exist

Build it inside the game's own folder (`<game>/components/…`) from the same materials: tokens, the top-left light, an extruded edge and a ground shadow. If it is clearly reusable across games, say so in your report so it can be promoted into `core/depth/`.
