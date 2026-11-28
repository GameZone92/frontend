import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CATEGORIES, COMING_SOON, GAMES } from '../lib/games';
import GameTile from './GameTile';
import { Ico } from './Art';

/**
 * Tabs + search + tile grid. With `syncUrl`, the active tab lives in `?cat=`
 * so sidebar links like /games?cat=cards land on the right tab.
 */
export default function GameCatalog({ title = 'Pick your games', syncUrl = false, as: Heading = 'h2' }) {
  const [params, setParams] = useSearchParams();
  const [localCat, setLocalCat] = useState('all');
  const [query, setQuery] = useState('');

  const urlCat = params.get('cat');
  const cat = syncUrl ? (CATEGORIES.some((c) => c.key === urlCat) ? urlCat : 'all') : localCat;
  const setCat = (key) => {
    if (!syncUrl) return setLocalCat(key);
    const next = new URLSearchParams(params);
    if (key === 'all') next.delete('cat');
    else next.set('cat', key);
    setParams(next, { replace: true });
  };

  const q = query.trim().toLowerCase();
  const match = (g) => (cat === 'all' || g.category === cat) && g.name.toLowerCase().includes(q);
  const playable = GAMES.filter(match);
  const soon = COMING_SOON.filter(match);

  return (
    <section className="catalog" id="catalog">
      <div className="catalog__head">
        <Heading className="catalog__title">
          <Ico name="gamepad" size={26} /> {title}
        </Heading>
        <span className="muted">
          {playable.length} playable · {soon.length} coming soon
        </span>
      </div>

      <div className="catalog__bar">
        <div className="catalog__tabs" role="tablist">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              role="tab"
              aria-selected={cat === c.key}
              className={cat === c.key ? 'is-active' : ''}
              onClick={() => setCat(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="catalog__search">
          <Ico name="search" size={18} />
          <input type="search" placeholder="Search games" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search games" />
        </label>
      </div>

      {playable.length + soon.length ? (
        <div className="tiles">
          {playable.map((g) => <GameTile key={g.slug} game={g} />)}
          {soon.map((g) => <GameTile key={g.slug} game={g} soon />)}
        </div>
      ) : (
        <div className="empty">
          <p>No games found.</p>
          <button className="btn btn--ghost" onClick={() => { setQuery(''); setCat('all'); }}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
