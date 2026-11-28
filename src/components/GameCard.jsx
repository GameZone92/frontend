import { Bomb, Gem, Hammer, Mole } from './Icons';

export function GameArt({ slug }) {
  if (slug === 'mines') {
    return (
      <div className="art art--mines">
        <div className="art__grid">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="art__tile">
              {i === 4 ? <Gem size={40} /> : i === 2 ? <Bomb size={34} /> : i === 6 ? <Gem size={30} /> : null}
            </span>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="art art--moles">
      <div className="art__hole art__hole--a"><Mole size={64} /></div>
      <div className="art__hole art__hole--b" />
      <div className="art__hole art__hole--c"><Mole size={48} /></div>
      <div className="art__hammer"><Hammer size={70} /></div>
    </div>
  );
}
