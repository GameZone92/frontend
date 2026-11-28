import { Button } from './ui/Button';

export interface GameLink {
  id: string;
  name: string;
}

interface GameSwitcherProps {
  games: GameLink[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function GameSwitcher({ games, activeId, onSelect }: GameSwitcherProps) {
  if (games.length < 2) return null;
  return (
    <nav
      className="flex items-center gap-1 rounded-xl border border-white/5 bg-bg-800/60 p-1 shadow-inner-glow"
      aria-label="Select game"
    >
      {games.map((g) => {
        const active = g.id === activeId;
        return (
          <Button
            key={g.id}
            type="button"
            variant="tab"
            size="none"
            onClick={() => onSelect(g.id)}
            aria-pressed={active}
            className="px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] sm:px-3 sm:text-xs"
          >
            {g.name}
          </Button>
        );
      })}
    </nav>
  );
}
