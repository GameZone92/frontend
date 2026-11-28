import { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { MINES } from '../lib/games';
import { round2 } from '../lib/fair';
import { BetAmount, Stat } from '../components/BetPanel';
import { Bomb, Gem } from '../components/Icons';

const MINE_OPTIONS = Array.from({ length: 24 }, (_, i) => i + 1);

export default function Mines() {
  const { placeBet, credit, roll, record, canPlay } = useWallet();
  const [bet, setBet] = useState(1);
  const [mineCount, setMineCount] = useState(3);
  const [phase, setPhase] = useState('idle'); // idle | playing | won | lost
  const [layout, setLayout] = useState([]);
  const [picked, setPicked] = useState([]); // revealed tile indices in order
  const [hitMine, setHitMine] = useState(null);
  const [proof, setProof] = useState(null);
  const [stake, setStake] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const playing = phase === 'playing';
  const safeCount = picked.length;
  const currentMult = MINES.multiplier(mineCount, safeCount);
  const nextMult = MINES.multiplier(mineCount, safeCount + 1);
  const maxSafe = MINES.tiles - mineCount;

  async function start() {
    setError('');
    if (!canPlay) {
      setError('Sign in or turn on demo play to place a bet.');
      return;
    }
    const amount = Number(bet) || 0;
    if (!placeBet(amount)) {
      setError('Insufficient demo balance. Click the balance chip to reset it.');
      return;
    }
    setBusy(true);
    const { values, proof: p } = await roll(mineCount);
    setLayout(MINES.layout(mineCount, values));
    setProof(p);
    setStake(amount);
    setPicked([]);
    setHitMine(null);
    setPhase('playing');
    setBusy(false);
  }

  function finish(result, safe, mineIdx = null) {
    const mult = result === 'won' ? MINES.multiplier(mineCount, safe) : 0;
    const payout = round2(stake * mult);
    if (payout > 0) credit(payout);
    record({ game: 'Mines', bet: stake, multiplier: mult, payout, proof, detail: `${mineCount} mines · ${safe} gems` });
    setHitMine(mineIdx);
    setPhase(result);
  }

  function reveal(i) {
    if (!playing || picked.includes(i)) return;
    if (layout.includes(i)) {
      setPicked((p) => [...p, i]);
      finish('lost', safeCount, i);
      return;
    }
    const next = [...picked, i];
    setPicked(next);
    if (next.length === maxSafe) finish('won', next.length);
  }

  function randomPick() {
    const free = Array.from({ length: 25 }, (_, i) => i).filter((i) => !picked.includes(i));
    reveal(free[Math.floor(Math.random() * free.length)]);
  }

  const over = phase === 'won' || phase === 'lost';

  return (
    <div className="game">
      <aside className="game__panel">
        <BetAmount value={bet} onChange={setBet} disabled={playing} />
        <label className="field">
          <span className="field__label">Mines</span>
          <select value={mineCount} disabled={playing} onChange={(e) => setMineCount(Number(e.target.value))}>
            {MINE_OPTIONS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>

        {playing ? (
          <>
            <div className="stat-row">
              <Stat label="Gems" value={`${safeCount} / ${maxSafe}`} />
              <Stat label="Next" value={`${nextMult.toFixed(2)}×`} />
            </div>
            <button
              className="btn btn--primary btn--block btn--lg"
              disabled={safeCount === 0}
              onClick={() => finish('won', safeCount)}
            >
              Cash out {round2(stake * currentMult).toFixed(2)}
            </button>
            <button className="btn btn--ghost btn--block" onClick={randomPick}>Random pick</button>
          </>
        ) : (
          <button className="btn btn--primary btn--block btn--lg" onClick={start} disabled={busy}>
            {Number(bet) > 0 ? 'Bet' : 'Play for free'}
          </button>
        )}
        {error && <p className="form-error">{error}</p>}

        <div className="mult-strip" aria-label="Multiplier ladder">
          {Array.from({ length: Math.min(maxSafe, 8) }, (_, k) => k + 1).map((k) => (
            <span key={k} className={k <= safeCount ? 'is-hit' : ''}>
              {MINES.multiplier(mineCount, k).toFixed(2)}×
            </span>
          ))}
        </div>
      </aside>

      <section className="game__stage stage--mines">
        <div className={`mines-grid ${playing ? 'is-live' : ''}`}>
          {Array.from({ length: 25 }, (_, i) => {
            const isMine = layout.includes(i);
            const isPicked = picked.includes(i);
            const show = isPicked || (over && layout.length);
            const cls = [
              'tile',
              show ? 'is-open' : '',
              show && isMine ? 'is-mine' : '',
              show && !isMine ? 'is-gem' : '',
              over && !isPicked ? 'is-faded' : '',
              hitMine === i ? 'is-boom' : '',
            ].join(' ');
            return (
              <button key={i} className={cls} disabled={!playing || isPicked} onClick={() => reveal(i)} aria-label={`Tile ${i + 1}`}>
                {show ? isMine ? <Bomb size={44} /> : <Gem size={44} /> : null}
              </button>
            );
          })}
        </div>

        {over && (
          <div className={`result-badge ${phase === 'won' ? 'is-win' : 'is-loss'}`}>
            {phase === 'won' ? (
              <>
                <b>{currentMult.toFixed(2)}×</b>
                <span>+{round2(stake * currentMult).toFixed(2)}</span>
              </>
            ) : (
              <>
                <b>Boom</b>
                <span>−{stake.toFixed(2)}</span>
              </>
            )}
          </div>
        )}
        {proof && (
          <p className="stage__proof mono">
            nonce {proof.nonce} · client {proof.clientSeed.slice(0, 10)}…
          </p>
        )}
      </section>
    </div>
  );
}
