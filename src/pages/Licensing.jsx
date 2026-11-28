import { useState } from 'react';
import { GAMES } from '../lib/games';
import { GameArt } from '../components/GameCard';
import FAQ from '../components/FAQ';
import { FAQ_ITEMS } from './Home';

const TIERS = [
  { name: 'Instant', desc: 'Fast single-action games. Light math, quick to integrate.', games: ['Mines', 'Moles'] },
  { name: 'Multi-step', desc: 'Climb, cash-out and streak mechanics with richer state.', games: ['Coming soon'] },
  { name: 'Table & cards', desc: 'Classic table formats rebuilt as originals.', games: ['Coming soon'] },
];

const LICENSE_FAQ = [
  { q: 'How are the games delivered?', a: 'As self-contained React source folders with the maths module, assets and a wallet adapter you wire to your backend.' },
  { q: 'Can I use my own backend or RNG?', a: 'Yes. The outcome function takes floats in, so you can feed it your own RNG or keep our HMAC-SHA256 seed scheme.' },
  { q: 'Do new games get added?', a: 'Yes. New titles are released regularly, and licensees can add them to an existing deal.' },
  FAQ_ITEMS[5],
];

export default function Licensing() {
  const [picked, setPicked] = useState(['mines', 'moles']);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', notes: '' });

  const toggle = (slug) => setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e) {
    e.preventDefault();
    if (!picked.length) return;
    setSent(true);
  }

  return (
    <div className="page-top">
      <section className="section">
        <div className="container">
          <div className="section__head section__head--center">
            <span className="eyebrow">Licensing</span>
            <h1 className="h2">Get your games, ship in days.</h1>
            <p className="lead">Pick the titles you need. You get clean, self-contained code with provably fair maths built in.</p>
          </div>

          <div className="tiers">
            {TIERS.map((t) => (
              <div key={t.name} className="tier card">
                <h3>{t.name}</h3>
                <p className="muted">{t.desc}</p>
                <span className="field__label">Games in this tier</span>
                <div className="tier__games">
                  {t.games.map((g) => (
                    <span key={g} className={`pill ${g === 'Coming soon' ? 'pill--outline' : ''}`}>{g}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div id="request" className="request card">
            {sent ? (
              <div className="request__done">
                <h3>Request received</h3>
                <p className="muted">
                  Thanks{form.name ? `, ${form.name}` : ''}. We'll send pricing for {picked.length} game{picked.length > 1 ? 's' : ''} to {form.email} within 24 hours.
                </p>
                <button className="btn btn--ghost" onClick={() => setSent(false)}>Send another request</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Request games and get pricing</h3>
                <p className="muted">Tell us which games you need. We'll send pricing within 24 hours.</p>

                <span className="field__label">Pick your games</span>
                <div className="pick-grid">
                  {GAMES.map((g) => (
                    <button
                      type="button"
                      key={g.slug}
                      className={`pick ${picked.includes(g.slug) ? 'is-picked' : ''}`}
                      style={{ '--g-accent': g.accent, '--g-accent-2': g.accent2 }}
                      onClick={() => toggle(g.slug)}
                      aria-pressed={picked.includes(g.slug)}
                    >
                      <GameArt slug={g.slug} />
                      <span className="pick__name">{g.name}</span>
                      <span className="pick__check" aria-hidden="true">✓</span>
                    </button>
                  ))}
                </div>

                <div className="form-grid">
                  <label className="field">
                    <span className="field__label">Name</span>
                    <input required value={form.name} onChange={update('name')} />
                  </label>
                  <label className="field">
                    <span className="field__label">Work email</span>
                    <input required type="email" value={form.email} onChange={update('email')} />
                  </label>
                  <label className="field field--wide">
                    <span className="field__label">Company / platform</span>
                    <input value={form.company} onChange={update('company')} />
                  </label>
                  <label className="field field--wide">
                    <span className="field__label">Anything else?</span>
                    <textarea rows="3" value={form.notes} onChange={update('notes')} />
                  </label>
                </div>
                {!picked.length && <p className="form-error">Pick at least one game.</p>}
                <button className="btn btn--primary btn--lg" type="submit" disabled={!picked.length}>
                  Request {picked.length || ''} game{picked.length === 1 ? '' : 's'}
                </button>
              </form>
            )}
          </div>

          <div className="narrow" style={{ marginTop: 72 }}>
            <div className="section__head section__head--center">
              <h2 className="h3">Licensing FAQ</h2>
            </div>
            <FAQ items={LICENSE_FAQ} />
          </div>
        </div>
      </section>
    </div>
  );
}
