import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="section page-top center">
      <div className="container narrow">
        <h1 className="h2">404</h1>
        <p className="muted">This page took a wrong turn.</p>
        <Link to="/" className="btn btn--primary">Back home</Link>
      </div>
    </section>
  );
}
