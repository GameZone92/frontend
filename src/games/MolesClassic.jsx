import { useEffect, useRef, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { MOLES } from '../lib/games';
import { round2 } from '../lib/fair';
import { BetAmount, Stat } from '../components/BetPanel';
import { Hammer, Mole } from '../components/Icons';

const MOLE_OPTIONS = [1, 2, 3, 4, 5, 6];
const REVEAL_MS = 900;

export default function Moles() {
  const { placeBet, credit, roll, record, canPlay } = useWallet();
  const [bet, setBet] = useState(1);
  const [moleCount, setMoleCount] = useState(3);
  const [phase, setPhase] = useState('idle'); // idle | playing | won | lost
  const [hits, setHits] = useState(0);
  const [stake, setStake] = useState(0);
  const [swing, setSwing] = useState(null); // { hole, layout, hit }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [proofs, setProofs] = useState([]);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const playing = phase === 'playing';
  const currentMult = MOLES.multiplier(moleCount, hits);
  const nextMult = MOLES.multiplier(moleCount, hits + 1);
  const chance = ((moleCount / MOLES.holes) * 100).toFixed(1);

  function start() {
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
    clearTimeout(timer.current);
    setStake(amount);
    setHits(0);
    setSwing(null);
    setProofs([]);
    setPhase('playing');
  }

  function finish(result, finalHits, lastProofs) {
    const mult = result === 'won' ? MOLES.multiplier(moleCount, finalHits) : 0;
    const payout = round2(stake * mult);
    if (payout > 0) credit(payout);
    record({
      game: 'Moles',
      bet: stake,
      multiplier: mult,
      payout,
      proof: lastProofs[lastProofs.length - 1],
      detail: `${moleCount} moles · ${finalHits} caught`,
    });
    setPhase(result);
  }

  async function whack(hole) {
    if (!playing || busy) return;
    setBusy(true);
    const { values, proof } = await roll(moleCount);
    const layout = MOLES.layout(moleCount, values);
    const hit = layout.includes(hole);
    const nextProofs = [...proofs, proof];
    setProofs(nextProofs);
    setSwing({ hole, layout, hit });

    if (!hit) {
      finish('lost', hits, nextProofs);
      setBusy(false);
      return;
    }
    const nextHits = hits + 1;
    setHits(nextHits);
    if (MOLES.multiplier(moleCount, nextHits) >= MOLES.maxMultiplier) {
      // Max win reached — cash out automatically.
      finish('won', nextHits, nextProofs);
      setBusy(false);
      return;
    }
    timer.current = setTimeout(() => {
      setSwing(null);
      setBusy(false);
    }, REVEAL_MS);
  }

  function cashOut() {
    clearTimeout(timer.current);
    setBusy(false);
    finish('won', hits, proofs);
  }

  const over = phase === 'won' || phase === 'lost';

  return (
    <div className="game">
      <aside className="game__panel">
        <BetAmount value={bet} onChange={setBet} disabled={playing} />
        <label className="field">
          <span className="field__label">
            Moles <span className="muted">{chance}% per swing</span>
          </span>
          <div className="segmented">
            {MOLE_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                className={n === moleCount ? 'is-active' : ''}
                disabled={playing}
                onClick={() => setMoleCount(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </label>

        {playing ? (
          <>
            <div className="stat-row">
              <Stat label="Caught" value={hits} />
              <Stat label="Next" value={`${nextMult.toFixed(2)}×`} />
            </div>
            <button className="btn btn--primary btn--block btn--lg" disabled={hits === 0 || busy} onClick={cashOut}>
              Cash out {round2(stake * currentMult).toFixed(2)}
            </button>
            <button
              className="btn btn--ghost btn--block"
              disabled={busy}
              onClick={() => whack(Math.floor(Math.random() * MOLES.holes))}
            >
              Random pick
            </button>
          </>
        ) : (
          <button className="btn btn--primary btn--block btn--lg" onClick={start}>
            {Number(bet) > 0 ? 'Bet' : 'Play for free'}
          </button>
        )}
        {error && <p className="form-error">{error}</p>}

        <div className="mult-strip" aria-label="Multiplier ladder">
          {Array.from({ length: 8 }, (_, k) => k + 1).map((k) => (
            <span key={k} className={k <= hits ? 'is-hit' : ''}>
              {MOLES.multiplier(moleCount, k).toFixed(2)}×
            </span>
          ))}
        </div>
      </aside>

      <section className="game__stage stage--moles">
        <p className="stage__hint">
          {playing
            ? busy
              ? swing?.hit
                ? 'Got one! Moles are hiding again…'
                : '…'
              : 'Pick a hole and swing.'
            : over
              ? 'Round over. Press Bet to play again.'
              : 'Press Bet to start a round.'}
        </p>
        <div className={`moles-field ${playing && !busy ? 'is-live' : ''}`}>
          {Array.from({ length: MOLES.holes }, (_, i) => {
            const hasMole = swing?.layout.includes(i);
            const isTarget = swing?.hole === i;
            return (
              <button
                key={i}
                className={`hole ${hasMole ? 'has-mole' : ''} ${isTarget ? (swing.hit ? 'is-hit' : 'is-miss') : ''}`}
                disabled={!playing || busy}
                onClick={() => whack(i)}
                aria-label={`Hole ${i + 1}`}
              >
                <span className="hole__mole"><Mole size={78} /></span>
                <span className="hole__rim" />
                {isTarget && <span className="hole__hammer"><Hammer size={64} /></span>}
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
                <b>Missed</b>
                <span>−{stake.toFixed(2)}</span>
              </>
            )}
          </div>
        )}
        {proofs.length > 0 && (
          <p className="stage__proof mono">
            nonces {proofs[0].nonce}–{proofs[proofs.length - 1].nonce} · one nonce per swing
          </p>
        )}
      </section>
    </div>
  );
}
