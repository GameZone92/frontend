import { Link } from 'react-router';
import { Logo } from './Icons';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" className="brand">
            <Logo />
            <span>Gamezone</span>
          </Link>
          <p className="muted">
            Original casino-style games, made in-house. Every round can be verified, and every title can be licensed.
          </p>
        </div>
        <div>
          <h4>Games</h4>
          <Link to="/games/mines">Mines</Link>
          <Link to="/games/moles">Moles</Link>
          <Link to="/games">All originals</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/licensing">Licensing</Link>
          <Link to="/fairness">Provably fair</Link>
          <Link to="/licensing#request">Contact</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/signin">Sign in</Link>
          <Link to="/signup">Create account</Link>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} Gamezone. Demo credits only. No real money is wagered on this site.</span>
        <span className="pill pill--outline">18+ · Play responsibly</span>
      </div>
    </footer>
  );
}
