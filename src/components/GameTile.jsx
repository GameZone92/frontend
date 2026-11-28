import { Link } from 'react-router';
import { Bomb, Gem, Hammer, Mole } from './Icons';
import { Balls, Coin, Dice, Ico, PlayingCards, Rocket, Wheel } from './Art';

export function TileArt({ slug }) {
  switch (slug) {
    case 'mines':
      return (
        <div className="tart tart--mines">
          <Gem size={120} />
          <span className="tart__bomb"><Bomb size={70} /></span>
          <span className="tart__coin"><Coin size={30} /></span>
        </div>
      );
    case 'moles':
      return (
        <div className="tart tart--moles">
          <span className="tart__hole" />
          <span className="tart__mole"><Mole size={110} /></span>
          <span className="tart__hammer"><Hammer size={84} /></span>
        </div>
      );
    case 'crash':
      return <div className="tart"><Rocket size={130} /></div>;
    case 'dice':
      return <div className="tart"><Dice size={130} /></div>;
    case 'wheel':
      return <div className="tart"><Wheel size={130} /></div>;
    case 'hilo':
      return <div className="tart"><PlayingCards size={130} /></div>;
    case 'blackjack':
      return <div className="tart"><PlayingCards size={130} double /></div>;
    default:
      return <div className="tart"><Balls size={130} /></div>;
  }
}

export default function GameTile({ game, soon = false }) {
  const style = { '--t-from': game.tile.from, '--t-to': game.tile.to };
  const body = (
    <>
      <div className="gtile__art"><TileArt slug={game.slug} /></div>
      <div className="gtile__name">
        <b>{game.name}</b>
        <span>Original game</span>
      </div>
      {soon && (
        <span className="gtile__soon"><Ico name="lock" size={13} /> Coming soon</span>
      )}
    </>
  );

  if (soon) {
    return (
      <div className="gtile is-soon" style={style} aria-label={`${game.name}, coming soon`}>
        {body}
      </div>
    );
  }
  return (
    <Link to={`/games/${game.slug}`} className="gtile" style={style} aria-label={`Play ${game.name}`}>
      {body}
    </Link>
  );
}
