import { useState } from 'react';
import { Link } from 'react-router';
import { useWallet } from '../context/WalletContext';

export default function FairnessPanel({ game }) {
  const { seeds, revealed, rotateSeeds } = useWallet();
  const [client, setClient] = useState('');
  const [busy, setBusy] = useState(false);

  const rotate = async () => {
    setBusy(true);
    await rotateSeeds(client);
    setClient('');
    setBusy(false);
  };

  return (
    <div className="fair-panel">
      <div className="fair-panel__grid">
        <div className="kv">
          <span>Active server seed (SHA-256 hashed)</span>
          <code>{seeds?.serverHash ?? '…'}</code>
        </div>
        <div className="kv">
          <span>Active client seed</span>
          <code>{seeds?.clientSeed ?? '…'}</code>
        </div>
        <div className="kv">
          <span>Next nonce</span>
          <code>{seeds?.nonce ?? 0}</code>
        </div>
      </div>
      <div className="fair-panel__rotate">
        <input
          placeholder="New client seed (optional)"
          value={client}
          onChange={(e) => setClient(e.target.value)}
          maxLength={64}
        />
        <button className="btn btn--ghost" onClick={rotate} disabled={busy}>
          Rotate seed pair
        </button>
      </div>
      <p className="muted small">
        Rotating reveals the current server seed so you can check every bet made with it.
      </p>

      {revealed.length > 0 && (
        <div className="fair-panel__revealed">
          <h4>Revealed seed pairs</h4>
          {revealed.slice(0, 4).map((s) => (
            <div key={s.serverHash} className="revealed-row">
              <code title={s.serverSeed}>{s.serverSeed.slice(0, 20)}…</code>
              <span className="muted">{s.nonce} bets</span>
              <Link
                className="link"
                to={`/fairness?game=${game}&server=${s.serverSeed}&client=${encodeURIComponent(s.clientSeed)}&nonce=0`}
              >
                Verify
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
