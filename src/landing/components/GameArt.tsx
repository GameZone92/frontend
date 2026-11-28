import type { CatalogGame } from '../data/catalog';
import { THUMBNAILS } from '../data/thumbnails';

const CARD_SLUGS = ['hilo', 'poker', 'blackjack', 'baccarat', 'teen-patti', 'in-out'];
const GRID_SLUGS = ['mines', 'tower', 'keno', 'scratch'];

/** Cover artwork for a catalogue game: a real thumbnail when one exists, otherwise the prototype's drawn `.game-art`. */
export function GameArt({ game }: { game: Pick<CatalogGame, 'slug' | 'name'> & { id?: string } }) {
  const slug = (game.slug || game.id || game.name || '').toLowerCase();
  const thumbnail = THUMBNAILS[slug] ?? THUMBNAILS[game.slug] ?? (slug === 'twist' ? THUMBNAILS.twist : undefined);

  if (thumbnail) {
    return (
      <div className={`game-art art-${slug}`} aria-hidden="true">
        <img className="game-thumb" src={thumbnail} alt="" loading="lazy" />
      </div>
    );
  }

  return (
    <div className={`game-art art-${slug}`} aria-hidden="true">
      <span className="art-label">GAMEZONE ORIGINALS</span>
      {slug === 'crash' && (
        <svg className="crash-graph" viewBox="0 0 240 150">
          <path
            d="M15 135 Q130 130 218 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
          />
          <path
            d="m190 25 31-10-6 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
          />
          <text x="24" y="64">
            7.48x
          </text>
        </svg>
      )}
      {GRID_SLUGS.includes(slug) && (
        <div className={`art-grid grid-${slug}`}>
          {Array.from({ length: slug === 'keno' ? 20 : 9 }, (_, i) => (
            <span key={i} className={i % 4 === 0 ? 'tile-hit' : ''}>
              {slug === 'keno'
                ? i + 1
                : i % 4 === 0
                  ? '✦'
                  : slug === 'scratch'
                    ? '?'
                    : ''}
            </span>
          ))}
        </div>
      )}
      {slug === 'dice' && (
        <div className="dice-visual">
          <div className="dice-face">⚄</div>
          <span className="dice-value">34.71</span>
        </div>
      )}
      {slug === 'snakes' && (
        <div className="dice-visual">
          <div className="dice-face">⚄</div>
          <span className="dice-value">🐍</span>
        </div>
      )}
      {slug === 'pump' && (
        <div className="pump-visual flex items-center justify-center">
          <span className="text-4xl filter drop-shadow-[0_4px_16px_rgba(244,63,94,0.7)]">🎈</span>
        </div>
      )}
      {slug === 'limbo' && (
        <div className="limbo-value">
          12.48<span>x</span>
        </div>
      )}
      {slug === 'wheel' && (
        <div className="wheel-visual">
          <span />
        </div>
      )}
      {slug === 'darts' && (
        <div className="darts-visual">
          <span />
        </div>
      )}
      {slug === 'jade' && (
        <div className="jade-visual">
          <span />
        </div>
      )}
      {CARD_SLUGS.includes(slug) && (
        <div className={`playing-cards cards-${slug}`}>
          <span>
            A<b>♠</b>
            <small>♠</small>
          </span>
          <span className="red-card">
            {slug === 'hilo' ? '9' : 'K'}
            <b>♥</b>
            <small>♥</small>
          </span>
          {slug === 'poker' && (
            <span>
              J<b>♣</b>
              <small>♣</small>
            </span>
          )}
        </div>
      )}
      {slug === 'coin' && (
        <div className="coin-visual">
          <span>★</span>
          <span>♛</span>
        </div>
      )}
      {slug === 'double' && (
        <div className="double-visual">
          {[4, 13, 0, 6, 10].map((n, i) => (
            <span
              key={n}
              className={
                i === 2 ? 'green-number' : i % 2 === 0 ? 'red-number' : ''
              }
            >
              {n}
            </span>
          ))}
        </div>
      )}
      {slug === 'plinko' && (
        <div className="plinko-visual">
          {[3, 4, 5, 6, 7].map((n) => (
            <div key={n}>
              {Array.from({ length: n }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          ))}
          <div className="plinko-bins">▣ ▣ ▣ ▣ ▣ ▣ ▣</div>
        </div>
      )}
      <strong className="art-title">{game.name}</strong>
      <span className="art-bottom">ORIGINAL GAME</span>
    </div>
  );
}
