import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { getGame, GAMES } from '../lib/games';
import { useWallet } from '../context/WalletContext';
import Mines from '../games/MinesClassic';
import Moles from '../games/MolesClassic';
import FairnessPanel from '../components/FairnessPanel';
import GameTile from '../components/GameTile';
import NotFound from './NotFound';

const COMPONENTS = { mines: Mines, moles: Moles };
const TABS = ['How to play', 'Provably fair', 'My bets'];

export default function GamePage() {
  const { slug } = useParams();
  const game = getGame(slug);
  const { history } = useWallet();
  const [tab, setTab] = useState(TABS[0]);

  if (!game) return <NotFound />;
  const Game = COMPONENTS[slug];
  const myBets = history.filter((h) => h.game === game.name);

  return (
    <div className="page" style={{ '--g-accent': game.accent, '--g-accent-2': game.accent2 }}>
      <div>
        <nav className="crumbs">
          <Link to="/games">Games</Link> <span>/</span> <b>{game.name}</b>
        </nav>
        <div className="game-head">
          <div>
            <h1 className="h2">{game.name}</h1>
            <p className="muted">{game.tagline}</p>
          </div>
          <div className="game-head__pills">
            <span className="pill">RTP {game.rtp}</span>
            <span className="pill">Max {game.maxWin}</span>
            <span className="pill pill--accent">Provably fair</span>
          </div>
        </div>

        <Game key={slug} />

        <div className="tabs">
          <div className="tabs__bar" role="tablist">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <div className="tabs__body">
            {tab === 'How to play' && (
              <div className="howto">
                <p>{game.description}</p>
                <ol>
                  {game.howTo.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <p className="muted small">
                  Theoretical return to player is {game.rtp}. Results come from HMAC-SHA256 seeds and can be checked on the{' '}
                  <Link to="/fairness" className="link">fairness page</Link>.
                </p>
              </div>
            )}
            {tab === 'Provably fair' && <FairnessPanel game={slug} />}
            {tab === 'My bets' &&
              (myBets.length ? (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr><th>Time</th><th>Details</th><th>Bet</th><th>Multiplier</th><th>Payout</th></tr>
                    </thead>
                    <tbody>
                      {myBets.map((b) => (
                        <tr key={b.id}>
                          <td>{new Date(b.at).toLocaleTimeString()}</td>
                          <td className="muted">{b.detail}</td>
                          <td className="mono">{b.bet.toFixed(2)}</td>
                          <td className="mono">{b.multiplier.toFixed(2)}×</td>
                          <td className={`mono ${b.payout > 0 ? 'win' : 'loss'}`}>
                            {b.payout > 0 ? `+${b.payout.toFixed(2)}` : `−${b.bet.toFixed(2)}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted">No bets yet. Your rounds will show up here.</p>
              ))}
          </div>
        </div>

        <div className="section__head" style={{ marginTop: 56 }}>
          <h2 className="h3">More originals</h2>
        </div>
        <div className="tiles">
          {GAMES.filter((g) => g.slug !== slug).map((g) => (
            <GameTile key={g.slug} game={g} />
          ))}
        </div>
      </div>
    </div>
  );
}
