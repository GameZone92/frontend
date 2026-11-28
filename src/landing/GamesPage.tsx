import { useMemo, useState } from 'react';
import { ArrowLeft, Layers, Search } from 'lucide-react';
import type { GameDefinition } from '@games/types';
import {
  Accordion,
  Button,
  Heading,
  Paragraph,
  Tag,
} from '@shared/components/ui';
import { OptionsList } from '@shared/components/ui/OptionsList';
import { GameCard } from './components/GameCard';
import { SectionHeading } from './components/SectionHeading';
import {
  CATEGORIES,
  toCatalogGame,
  type CatalogGame,
  type Category,
} from './data/catalog';
import {
  ORIGINALS_FAQS,
  SORT_OPTIONS,
  type SortKey,
} from './data/originals';
import { useCatalogFilterStore } from './store/catalogFilterStore';

interface GamesPageProps {
  games: GameDefinition[];
  onSelect: (gameId: string) => void;
  onBack: () => void;
}

const FAQ_ITEMS = ORIGINALS_FAQS.map(([q, a]) => ({
  id: q,
  title: q,
  content: <Paragraph>{a}</Paragraph>,
}));

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

/** "$2,999" → 2999; games without a price sort last. */
const priceOf = (g: CatalogGame) =>
  Number(g.price.replace(/[^\d.]/g, '')) || Number.POSITIVE_INFINITY;

function sortGames(list: CatalogGame[], sort: SortKey): CatalogGame[] {
  switch (sort) {
    case 'az':
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    case 'za':
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    case 'price-asc':
      return [...list].sort((a, b) => priceOf(a) - priceOf(b));
    case 'price-desc':
      return [...list].sort((a, b) => priceOf(b) - priceOf(a));
    default:
      return list;
  }
}

/** All Originals: every installed game with search and sort. */
export function GamesPage({ games, onSelect, onBack }: GamesPageProps) {
  const category = useCatalogFilterStore((s) => s.category);
  const setCategory = useCatalogFilterStore((s) => s.setCategory);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const catalog = useMemo(() => games.map(toCatalogGame), [games]);
  const matching = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = catalog.filter(
      (g) =>
        (category === 'All games' || g.category === category) &&
        g.name.toLowerCase().includes(query),
    );
    return sortGames(filtered, sort);
  }, [catalog, category, search, sort]);

  const changeCategory = (c: Category) => setCategory(c);
  const clearFilters = () => {
    setSearch('');
    changeCategory('All games');
  };

  return (
    <div className="pb-2">
      <section className="pt-2">
        <div className="mb-6 flex items-center gap-3">
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Back to home"
            onClick={onBack}
          >
            <ArrowLeft />
          </Button>
          <Heading as="h1" variant="section">
            GameZone Originals
          </Heading>
          <Tag variant="meta" className="ml-auto">
            {games.length} games
          </Tag>
        </div>

        <div className="originals-toolbar flex-col content-md:flex-row">
          {/* Row 2: full-width search */}
          <label className="search-box">
            <Search />
            <input
              aria-label="Search games"
              placeholder="Search games"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {/* Row 1: category dropdown + sort dropdown + count */}
          <div className="originals-toolbar-row w-full content-md:w-[unset]">
            <div className="originals-toolbar-actions gap-1.5! content-md:gap-2 flex-col content-xs:flex-row w-full content-md:w-[unset]">
              <OptionsList
                open={isCategoryOpen}
                setOpen={setIsCategoryOpen}
                label="Category"
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={changeCategory}
                className="compact min-w-full content-xs:min-w-[calc(50%-3px)] content-md:min-w-fit"
              />
              <OptionsList
                open={isSortOpen}
                setOpen={setIsSortOpen}
                label="Sort by"
                options={SORT_OPTIONS}
                value={sort}
                onChange={(value) => setSort(value as SortKey)}
                className="compact min-w-full content-xs:min-w-[calc(50%-3px)] content-md:min-w-fit"
              />
            </div>
          </div>

        </div>

        {matching.length ? (
          <div className="game-grid">
            {matching.map((g) => (
              <GameCard key={g.id} game={g} onSelect={onSelect} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No games found.
            <br />
            <Button variant="link" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}

      </section>

      <section className="section">
        <SectionHeading
          icon={Layers}
          title="Frequently asked questions"
          meta={`${ORIGINALS_FAQS.length} answers`}
        />
        <Accordion items={FAQ_ITEMS} defaultOpenId={FAQ_ITEMS[0]?.id} />
      </section>
    </div>
  );
}

/** "8 instant games, 4 card games and 3 lottery games." from the live catalogue. */
// function lineupCopy(catalog: CatalogGame[]): string {
//   const count = (c: Category) => catalog.filter((g) => g.category === c).length;
//   const parts = (
//     [
//       ['instant', count('Instant')],
//       ['card', count('Cards')],
//       ['lottery', count('Lottery')],
//     ] as const
//   )
//     .filter(([, n]) => n > 0)
//     .map(([label, n]) => `${n} ${label} ${n === 1 ? 'game' : 'games'}`);
//   if (!parts.length) return '';
//   const list =
//     parts.length === 1
//       ? parts[0]
//       : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
//   return `There are ${catalog.length} Originals today: ${list}. Instant games settle in a single action, card games play out hand by hand, and lottery games reveal a draw.`;
// }
