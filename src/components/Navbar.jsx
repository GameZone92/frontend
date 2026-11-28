import { Link, NavLink } from 'react-router';
import { useWallet } from '../context/WalletContext';
import { Logo } from './Icons';
import { Ico } from './Art';

const LINKS = [
  { to: '/games', label: 'Games' },
  { to: '/licensing', label: 'Pricing' },
  { to: '/#faq', label: 'FAQ' },
];

const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Navbar({ onMenu, onChat }) {
  const { balance, demo, setDemo, user, signOut, resetBalance } = useWallet();

  return (
    <header className="nav">
      <div className="nav__inner">
        <button className="icon-btn nav__burger" onClick={onMenu} aria-label="Open navigation">
          <Ico name="menu" size={22} />
        </button>
        <Link to="/" className="brand" aria-label="Gamezone home">
          <Logo size={34} />
          <span>Gamezone<i>.</i></span>
        </Link>

        <nav className="nav__links">
          {LINKS.map((l) =>
            l.to.includes('#') ? (
              <Link key={l.to} to={l.to} className="nav__link">{l.label}</Link>
            ) : (
              <NavLink key={l.to} to={l.to} className="nav__link">{l.label}</NavLink>
            ),
          )}
        </nav>

        <div className="nav__right">
          <div className="demo-box">
            <button
              role="switch"
              aria-checked={demo}
              aria-label="Demo play"
              className={`switch ${demo ? 'is-on' : ''}`}
              onClick={() => setDemo(!demo)}
            >
              <span />
            </button>
            <div className="demo-box__bal">
              <span>{demo ? 'Demo' : 'Demo off'}</span>
              <b className="mono">${money(balance)}</b>
            </div>
            <button className="icon-btn" onClick={resetBalance} title="Reset demo balance" aria-label="Reset demo balance">
              <Ico name="reset" size={18} />
            </button>
          </div>

          <button className="icon-btn icon-btn--box nav__chat" onClick={onChat} aria-label="Open chat">
            <Ico name="chat" size={20} />
          </button>

          {user ? (
            <div className="nav__user">
              <span className="avatar" title={user.name}>{user.name.slice(0, 1).toUpperCase()}</span>
              <button className="btn btn--ghost btn--sm" onClick={signOut}>Sign out</button>
            </div>
          ) : (
            <Link to="/signin" className="btn btn--primary nav__signin">
              <Ico name="signin" size={18} /> <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
