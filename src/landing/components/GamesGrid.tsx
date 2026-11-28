import { useMemo, useState, type ReactNode, type RefObject } from 'react';
import { Gamepad2, Search } from 'lucide-react';
import type { GameDefinition } from '@games/types';
import { Button } from '@shared/components/ui';
import {
  CATEGORIES,
  toCatalogGame,
  type Category,
} from '../data/catalog';
import { GameCard } from './GameCard';
import { SectionHeading } from './SectionHeading';

interface GamesGridProps {
  games: GameDefinition[];
  onSelect: (id: string) => void;
  scrollAnchorRef?: RefObject<HTMLElement | null>;
  heading?: string;
  /** Replaces the default "N original games" note in the section header. */
  headerAction?: ReactNode;
  /** Controlled filters. When omitted the grid keeps its own state. */
  category?: Category;
  onCategoryChange?: (category: Category) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  /** Caps how many games each tab shows. Searching lifts the cap. */
  maxGames?: number;
}

export function GamesGrid({
  games,
  onSelect,
  scrollAnchorRef,
  heading = 'Pick your games',
  headerAction,
  category: categoryProp,
  onCategoryChange,
  search: searchProp,
  onSearchChange,
  maxGames,
}: GamesGridProps) {
  const [localCategory, setLocalCategory] = useState<Category>('All games');
  const [localSearch, setLocalSearch] = useState('');
  const category = categoryProp ?? localCategory;
  const search = searchProp ?? localSearch;
  const setCategory = onCategoryChange ?? setLocalCategory;
  const setSearch = onSearchChange ?? setLocalSearch;

  const catalog = useMemo(() => games.map(toCatalogGame), [games]);
  const matches = catalog.filter(
    (g) =>
      (category === 'All games' || g.category === category) &&
      g.name.toLowerCase().includes(search.toLowerCase()),
  );
  const visible =
    maxGames !== undefined && !search
      ? matches.slice(0, maxGames)
      : matches;

  return (
    <section id="catalog" className="section" ref={scrollAnchorRef}>
      <SectionHeading
        icon={Gamepad2}
        title={heading}
        meta={
          headerAction ??
          `${matches.length} ${matches.length === 1 ? 'game' : 'games'}`
        }
      />
      <div className="catalog-toolbar">
        <div
          className="category-tabs"
          role="group"
          aria-label="Game categories"
        >
          {CATEGORIES.map((c) => (
            <Button
              key={c}
              variant="ghost"
              size="sm"
              data-active={c === category}
              aria-pressed={c === category}
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>
        <label className="search-box">
          <Search />
          <input
            aria-label="Search games"
            placeholder="Search games"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="game-grid">
        {visible.map((g) => (
          <GameCard key={g.id} game={g} onSelect={onSelect} />
        ))}
      </div>
      {!visible.length && (
        <div className="empty-state">
          No games found.
          <br />
          <Button
            variant="link"
            onClick={() => {
              setSearch('');
              setCategory('All games');
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}
