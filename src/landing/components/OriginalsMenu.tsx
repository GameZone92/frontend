import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUpDown,
  Bomb,
  Castle,
  CircleDot,
  Club,
  Coins,
  Crosshair,
  Diamond,
  Dices,
  Disc3,
  Drill,
  Egg,
  FerrisWheel,
  Gamepad2,
  Gauge,
  Grid3x3,
  Hammer,
  Hash,
  Rocket,
  Scissors,
  Spade,
  Ticket,
  TrendingUp,
  Triangle,
  Worm,
  type LucideIcon,
} from 'lucide-react';
import type { GameDefinition } from '@games/types';

/** Menu icon per game id; unknown games fall back to a gamepad. */
const GAME_ICON: Record<string, LucideIcon> = {
  crash: TrendingUp,
  mines: Bomb,
  dice: Dices,
  limbo: Rocket,
  wheel: FerrisWheel,
  hilo: ArrowUpDown,
  tower: Castle,
  keno: Grid3x3,
  coinflip: Coins,
  videopoker: Spade,
  blackjack: Club,
  baccarat: Diamond,
  scratch: Ticket,
  double: Disc3,
  plinko: Triangle,
  hashdice: Hash,
  chicken: Egg,
  bingo: CircleDot,
  bullet: Crosshair,
  drill: Drill,
  rps: Scissors,
  pump: Gauge,
  moles: Hammer,
  snakes: Worm,
  parity: Rocket,
};

/** Delay before closing, so the pointer can cross from the link to the menu. */
const CLOSE_DELAY = 120;
const HEADER_HEIGHT = 64;

interface OriginalsMenuProps {
  games: GameDefinition[];
  onSelect: (gameId: string) => void;
  /** The sidebar link the menu hangs off. */
  children: ReactNode;
}

/**
 * Wraps a sidebar link with a hover flyout listing every original game.
 * The flyout is `position: fixed` so the sidebar's own scroll box doesn't
 * clip it; it opens flush against the sidebar's right edge.
 */
export function OriginalsMenu({ games, onSelect, children }: OriginalsMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [pos, setPos] = useState<{ top: number; left: number; maxHeight: number } | null>(null);

  const open = () => {
    window.clearTimeout(closeTimer.current);
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sidebarRight = el.closest('.sidebar')?.getBoundingClientRect().right ?? rect.right;
    const maxHeight = window.innerHeight - (HEADER_HEIGHT + 32);
    // Align with the link, nudged up when it would run past the viewport bottom.
    const top = HEADER_HEIGHT + 16;
    setPos({ top, left: sidebarRight, maxHeight });
  };

  const close = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setPos(null), CLOSE_DELAY);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // A scrolling sidebar or page would leave the fixed menu behind.
  useEffect(() => {
    if (!pos) return;
    const dismiss = () => setPos(null);
    const sidebar = wrapRef.current?.closest('.sidebar');
    sidebar?.addEventListener('scroll', dismiss);
    window.addEventListener('scroll', dismiss);
    return () => {
      sidebar?.removeEventListener('scroll', dismiss);
      window.removeEventListener('scroll', dismiss);
    };
  }, [pos]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setPos(null);
      }}
    >
      {children}
      {pos ? (
        // Transparent left padding bridges the sidebar edge to the panel.
        <div
          className="fixed z-10 pl-2 overflow-hidden rounded-xl"
          style={{ top: pos.top, left: pos.left }}
        >
          <div
            role="menu"
            aria-label="Original games"
            className="flex w-60 flex-col gap-0.5 overflow-y-auto rounded-xl border border-border bg-card p-2 shadow-(--shadow-overlay)"
            style={{ maxHeight: pos.maxHeight }}
          >
            <div className="px-3 pb-2 pt-1 text-xs font-semibold text-muted-foreground">
              Original games
            </div>
            {games.map((game) => {
              const Icon = GAME_ICON[game.id] ?? Gamepad2;
              return (
                <button
                  key={game.id}
                  type="button"
                  role="menuitem"
                  className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:bg-secondary focus-visible:text-foreground focus-visible:outline-none [&_svg]:size-4 [&_svg]:shrink-0"
                  onClick={() => {
                    window.clearTimeout(closeTimer.current);
                    setPos(null);
                    onSelect(game.id);
                  }}
                >
                  <Icon />
                  {game.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
