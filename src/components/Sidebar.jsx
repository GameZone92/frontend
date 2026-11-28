import { Link, useLocation } from 'react-router';
import { GAMES } from '../lib/games';
import { Ico } from './Art';

const EXPLORE = [
  { to: '/games', icon: 'sparkles', label: 'All Originals', chevron: true },
  { to: '/games?cat=instant', icon: 'bolt', label: 'Instant Games' },
  { to: '/games?cat=cards', icon: 'spade', label: 'Card Games' },
  { to: '/games?cat=lottery', icon: 'trophy', label: 'Lottery Games' },
];

const PLATFORM = [
  { to: '/licensing', icon: 'diamond', label: 'Pricing & Licences' },
  { to: '/#tech', icon: 'code', label: 'Tech Stack' },
  { to: '/#faq', icon: 'layers', label: 'FAQ' },
  { to: '/licensing#request', icon: 'headset', label: 'Help & Support' },
];

function SideLink({ to, icon, label, chevron }) {
  const { pathname, search } = useLocation();
  const active = !to.includes('#') && pathname + search === to;
  return (
    <Link to={to} className={`side-link ${active ? 'is-active' : ''}`}>
      <Ico name={icon} size={20} />
      <span>{label}</span>
      {chevron && <span className="side-link__chev"><Ico name="chevron" size={16} /></span>}
    </Link>
  );
}

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Site navigation">
        <Link to="/games" className={`side-catalog ${pathname === '/games' ? 'is-active' : ''}`}>
          <Ico name="gamepad" size={20} />
          <span>Game Catalogue</span>
          <span className="count-badge">{GAMES.length}</span>
        </Link>

        <h5 className="side-heading">Explore Games</h5>
        {EXPLORE.map((l) => <SideLink key={l.to} {...l} />)}

        <h5 className="side-heading">Your Platform</h5>
        {PLATFORM.map((l) => <SideLink key={l.to} {...l} />)}

        <div className="promo">
          <div className="promo__top">
            <span className="promo__icon"><Ico name="shield" size={22} /></span>
            <span className="promo__tag">B2B</span>
          </div>
          <h4>Own every line.</h4>
          <p>Get the full source and keep every cent your players wager.</p>
          <ul>
            <li><Ico name="check" size={14} stroke={3} /> Full source ownership</li>
            <li><Ico name="check" size={14} stroke={3} /> No revenue share</li>
            <li><Ico name="check" size={14} stroke={3} /> Live in days</li>
          </ul>
          <Link to="/licensing" className="btn btn--primary btn--block">
            Get your games <Ico name="arrow" size={16} />
          </Link>
        </div>
      </aside>
    </>
  );
}
