import { Button, Heading, Tag } from '@shared/components/ui';
import type { CatalogGame } from '../data/catalog';
import { GameArt } from './GameArt';

interface GameCardProps {
  game: CatalogGame;
  onSelect: (id: string) => void;
}

/** Catalogue tile: cover art that launches the game, then name and price. */
export function GameCard({ game: g, onSelect }: GameCardProps) {
  return (
    <article className="game-item" title={g.description}>
      <Button
        variant="ghost"
        className="game-cover-button"
        aria-label={`Play ${g.name}`}
        onClick={() => onSelect(g.id)}
      >
        <GameArt game={g} />
      </Button>
      <div className="game-details">
        <Heading as="h3" variant="item">
          {g.name} {g.isDemo ? (<Tag variant="price">{'demo'}</Tag>) : null}
        </Heading>
        <span className="flex items-baseline gap-1.5">
          <Tag variant="price">{g.price}</Tag>
          {g.originalPrice ? (
            <Tag
              variant="price"
              className="line-through text-muted-foreground opacity-60"
            >
              {g.originalPrice}
            </Tag>
          ) : null}
        </span>
      </div>
    </article>
  );
}
