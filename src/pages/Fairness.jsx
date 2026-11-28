import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { generateFloats, sha256 } from '../lib/fair';
import { MINES, MOLES } from '../lib/games';
import { Bomb, Gem, Mole } from '../components/Icons';
import FAQ from '../components/FAQ';
import { FAQ_ITEMS } from './Home';

export default function Fairness() {
  const [params] = useSearchParams();
  const [game, setGame] = useState(params.get('game') === 'moles' ? 'moles' : 'mines');
  const [server, setServer] = useState(params.get('server') ?? '');
  const [hash, setHash] = useState('');
  const [client, setClient] = useState(params.get('client') ?? '');
  const [nonce, setNonce] = useState(Number(params.get('nonce') ?? 0));
  const [count, setCount] = useState(3);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!server || !client) {
        setResult(null);
        return;
      }
      const n = Math.max(0, Math.floor(Number(nonce) || 0));
      const c = Math.min(Math.max(1, Number(count) || 1), game === 'mines' ? 24 : 6);
      const [floats, computed] = await Promise.all([generateFloats(server, client, n, c), sha256(server)]);
      if (cancelled) return;
      const layout = game === 'mines' ? MINES.layout(c, floats) : MOLES.layout(c, floats);
      setResult({ layout, computed, size: game === 'mines' ? 25 : 7 });
    })();
    return () => {
      cancelled = true;
    };
  }, [game, server, client, nonce, count]);

  const hashMatches = result && hash.trim() ? result.computed === hash.trim().toLowerCase() : null;

  return (
    <div className="page-top">
      <section className="section">
        <div className="container narrow">
          <div className="section__head section__head--center">
            <span className="eyebrow">Fairness &amp; odds</span>
            <h1 className="h2">How every bet is provably fair</h1>
            <p className="lead">
              Every round's result is fixed before you bet. Here's how, and how to check it yourself.
            </p>
          </div>

          <div className="prose">
            <h3>The formula</h3>
            <pre className="code">{`floats = HMAC_SHA256(serverSeed, clientSeed + ":" + nonce + ":" + round)
         → read 4 bytes at a time → number in [0, 1)

Mines  → shuffle 25 tiles with the first N floats, first N = mine positions
Moles  → shuffle 7 holes with the first N floats, first N = moles (one nonce per swing)`}</pre>
            <p className="muted">
              Before you play you see <b>SHA-256(serverSeed)</b>. When you rotate your seed pair, the server seed is
              revealed. Paste it below with your client seed and nonce, and you'll get exactly the layout you played.
            </p>
          </div>

          <div className="verifier card">
            <h3>Verify a round</h3>
            <div className="verifier__grid">
              <label className="field">
                <span className="field__label">Game</span>
                <div className="segmented">
                  {['mines', 'moles'].map((g) => (
                    <button key={g} type="button" className={game === g ? 'is-active' : ''} onClick={() => setGame(g)}>
                      {g === 'mines' ? 'Mines' : 'Moles'}
                    </button>
                  ))}
                </div>
              </label>
              <label className="field">
                <span className="field__label">{game === 'mines' ? 'Mines (1–24)' : 'Moles (1–6)'}</span>
                <input type="number" min="1" max={game === 'mines' ? 24 : 6} value={count} onChange={(e) => setCount(e.target.value)} />
              </label>
              <label className="field field--wide">
                <span className="field__label">Server seed (revealed)</span>
                <input value={server} onChange={(e) => setServer(e.target.value.trim())} placeholder="64 hex characters" />
              </label>
              <label className="field field--wide">
                <span className="field__label">Committed server seed hash (optional)</span>
                <input value={hash} onChange={(e) => setHash(e.target.value)} placeholder="Paste the hash you saw before betting" />
              </label>
              <label className="field">
                <span className="field__label">Client seed</span>
                <input value={client} onChange={(e) => setClient(e.target.value)} />
              </label>
              <label className="field">
                <span className="field__label">Nonce</span>
                <input type="number" min="0" value={nonce} onChange={(e) => setNonce(e.target.value)} />
              </label>
            </div>

            {result ? (
              <div className="verifier__out">
                <div className="kv">
                  <span>SHA-256(server seed)</span>
                  <code>{result.computed}</code>
                </div>
                {hashMatches !== null && (
                  <p className={hashMatches ? 'win' : 'loss'}>
                    {hashMatches ? '✓ Hash matches the commitment.' : '✗ Commitment hash mismatch.'}
                  </p>
                )}
                <div className={`verify-board verify-board--${game}`}>
                  {Array.from({ length: result.size }, (_, i) => (
                    <span key={i} className={result.layout.includes(i) ? 'is-on' : ''}>
                      {result.layout.includes(i)
                        ? game === 'mines' ? <Bomb size={26} /> : <Mole size={34} />
                        : game === 'mines' ? <Gem size={22} /> : null}
                    </span>
                  ))}
                </div>
                <p className="muted small">
                  {game === 'mines' ? 'Mine tiles' : 'Holes with moles'}: {result.layout.map((i) => i + 1).join(', ')}
                </p>
              </div>
            ) : (
              <p className="muted small">Enter a server seed and client seed to see the outcome.</p>
            )}
          </div>

          <div className="section__head section__head--center" style={{ marginTop: 64 }}>
            <h2 className="h3">Provably fair FAQ</h2>
          </div>
          <FAQ items={FAQ_ITEMS.slice(0, 4)} />
        </div>
      </section>
    </div>
  );
}
