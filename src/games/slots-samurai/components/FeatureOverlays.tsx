import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { StageLayerContext, formatMoney } from '../../core';
import { WIN_TIER_LABEL } from '../animation/animationManager';
import { slotEngine } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { useCountUp } from '../hooks/useCountUp';
import { SymbolArt } from './SymbolArt';

const CONFIG = slotEngine.config;

function Burst({ count = 18, className = 'ss-burst-petal' }: { count?: number; className?: string }) {
  return (
    <div className="ss-burst" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={className}
          style={{ ['--a' as string]: `${(360 / count) * i}deg`, ['--d' as string]: `${120 + ((i * 37) % 90)}px`, animationDelay: `${(i % 5) * 40}ms` }}
        />
      ))}
    </div>
  );
}

const PETAL = 'M0 0C-3.4-2.2-3.9-6.6-1.3-8.8L0-7.4 1.3-8.8C3.9-6.6 3.4-2.2 0 0Z';

/** One cherry blossom: five notched petals round a gold eye, centred on (x, y). */
function Sakura({ x = 0, y = 0, size = 1, turn = 0 }: { x?: number; y?: number; size?: number; turn?: number }) {
  return (
    <g className="ss-sakura" transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={PETAL} transform={`rotate(${a})`} />
      ))}
      <circle r="1.7" />
    </g>
  );
}

/** A blossoming branch tucked into a corner of the card. */
function BlossomSprig({ corner }: { corner: 'tl' | 'br' }) {
  return (
    <svg className={`ss-sprig is-${corner}`} viewBox="0 0 100 60" aria-hidden>
      <path className="ss-sprig-branch" d="M-4 6C16 9 32 17 52 15S82 6 104 12" />
      <path className="ss-sprig-branch is-twig" d="M30 14C35 23 41 30 48 34" />
      <Sakura x={22} y={11} size={0.95} turn={12} />
      <Sakura x={54} y={15} size={1.1} turn={-20} />
      <Sakura x={47} y={35} size={0.8} turn={30} />
      <Sakura x={82} y={9} size={0.75} turn={5} />
      <circle className="ss-sprig-bud" cx="68" cy="21" r="2.4" />
      <circle className="ss-sprig-bud" cx="95" cy="11" r="2" />
    </svg>
  );
}

/** Gold rule with a blossom in the middle, under a card's title. */
function Ornament() {
  return (
    <div className="ss-ornament" aria-hidden>
      <span />
      <svg viewBox="-10 -10 20 20">
        <Sakura />
      </svg>
      <span />
    </div>
  );
}

/**
 * A centred card over the whole game screen. `burst` flies out from it (drawn by the overlay, over the card,
 * never scrolling it). It goes in the stage's overlay layer, which also covers the status / recent-results row.
 */
function OverlayCard({ children, tone = 'night', burst }: { children: ReactNode; tone?: 'crimson' | 'night' | 'gold'; burst?: ReactNode }) {
  const stage = useContext(StageLayerContext);
  const overlay = (
    <motion.div
      className="ss-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        className={`ss-overlay-card is-${tone}`}
        initial={{ scale: 0.7, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        role="dialog"
        aria-modal="false"
      >
        <BlossomSprig corner="tl" />
        <BlossomSprig corner="br" />
        {children}
      </motion.div>
      {burst}
    </motion.div>
  );
  // The stage's layer mounts one commit after the stage.
  if (stage && !stage.layer) return null;
  return stage?.layer ? createPortal(overlay, stage.layer) : overlay;
}

/** Three Scatters: the Free Spins round waits for the player to start it. */
function FreeSpinsIntro() {
  const start = useSlotsSamuraiStore((s) => s.startFreeSpins);
  const pending = useSlotsSamuraiStore((s) => s.game.pending.find((p) => p.kind === 'freeSpins'));
  const fs = CONFIG.freeSpins;
  return (
    <OverlayCard tone="night" burst={<Burst />}>
      <div className="ss-overlay-art">
        <SymbolArt id="SCATTER" className="ss-overlay-symbol ss-anim-scatter" />
      </div>
      <p className="ss-ribbon">Scatter bonus</p>
      <h2 className="ss-brush-title">
        <span className="ss-fs-count">{fs.award}</span> Free Spins
      </h2>
      <Ornament />
      <ul className="ss-perks">
        <li>
          <strong>
            <span className="ss-times">×</span>
            {fs.winMultiplier}
          </strong>
          <span>on every win</span>
        </li>
        <li>
          <strong>Wilds</strong>
          <span>extra on every reel</span>
        </li>
        <li>
          <strong>+{fs.retrigger}</strong>
          <span>3 Scatters retrigger</span>
        </li>
      </ul>
      <p className="ss-overlay-sub">
        Up to {fs.max} spins{pending ? ` · $${formatMoney(pending.bet)} per spin` : ''}
      </p>
      <button type="button" className="ss-cta" onClick={start} autoFocus>
        Start Free Spins
      </button>
    </OverlayCard>
  );
}

/** End of a Free Spins round. */
function FreeSpinsResult() {
  const result = useSlotsSamuraiStore((s) => s.game.result);
  const close = useSlotsSamuraiStore((s) => s.closeResult);
  const total = result?.kind === 'freeSpins' ? result.state.totalWin : 0;
  const counted = useCountUp(total, result?.kind === 'freeSpins' ? `fs-${result.state.played}-${total}` : null, 1400);
  if (result?.kind !== 'freeSpins') return null;
  const fs = result.state;
  return (
    <OverlayCard tone="night" burst={<Burst count={24} className={total > 0 ? 'ss-burst-coin' : 'ss-burst-petal'} />}>
      <h2 className="ss-brush-title is-small">Free Spins Complete</h2>
      <Ornament />
      <p className="ss-overlay-label">Total win</p>
      <p className="ss-overlay-amount">${formatMoney(counted)}</p>
      <p className="ss-overlay-sub">{fs.bet > 0 ? `${(fs.totalWin / fs.bet).toFixed(2)}× your bet` : null}</p>
      <dl className="ss-overlay-stats">
        <div>
          <dt>Spins played</dt>
          <dd>{fs.played}</dd>
        </div>
        <div>
          <dt>Retriggers</dt>
          <dd>{fs.retriggers}</dd>
        </div>
        <div>
          <dt>Best spin</dt>
          <dd>${formatMoney(fs.biggestWin)}</dd>
        </div>
      </dl>
      {fs.forfeited > 0 ? <p className="ss-overlay-sub">The {CONFIG.freeSpins.max}-spin cap was reached.</p> : null}
      <button type="button" className="ss-cta" onClick={close} autoFocus>
        Collect
      </button>
    </OverlayCard>
  );
}

/** Big / Mega / Epic win celebration. Click to skip. */
function BigWin() {
  const presentation = useSlotsSamuraiStore((s) => s.presentation);
  const round = useSlotsSamuraiStore((s) => s.game.current);
  const skip = useSlotsSamuraiStore((s) => s.skipPresentation);
  const tier = presentation?.tier;
  const big = tier === 'big' || tier === 'mega' || tier === 'epic';
  const win = big && round ? round.win : 0;
  const counted = useCountUp(win, big ? (presentation?.key ?? null) : null, tier === 'epic' ? 3600 : tier === 'mega' ? 2800 : 2000);
  return (
    <AnimatePresence>
      {big && round ? (
        <motion.button
          type="button"
          key={presentation!.key}
          className={`ss-bigwin is-${tier}`}
          onClick={skip}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-label="Skip win presentation"
        >
          <Burst count={28} className="ss-burst-coin" />
          <motion.span
            className="ss-bigwin-title"
            initial={{ scale: 0.3, rotate: -8 }}
            animate={{ scale: [0.3, 1.15, 1], rotate: [-8, 3, 0] }}
            transition={{ duration: 0.7 }}
          >
            {WIN_TIER_LABEL[tier]}
          </motion.span>
          <span className="ss-bigwin-amount">${formatMoney(counted)}</span>
          <span className="ss-bigwin-x">{(round.win / round.bet).toFixed(2)}× bet</span>
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}

/** "+10 Free Spins" when the round retriggers. */
function RetriggerBanner() {
  const retrigger = useSlotsSamuraiStore((s) => s.retrigger);
  return (
    <AnimatePresence>
      {retrigger ? (
        <motion.div
          key={retrigger.key}
          className="ss-retrigger"
          initial={{ scale: 0.4, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          role="status"
        >
          +{retrigger.added} FREE SPINS
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Every overlay of the stage: big wins, the retrigger banner and the Free Spins screens. */
export function FeatureOverlays() {
  const state = useSlotsSamuraiStore((s) => s.game.state);
  return (
    <>
      <BigWin />
      <RetriggerBanner />
      <AnimatePresence>
        {state === 'FREE_SPINS_INTRO' ? <FreeSpinsIntro key="fs-intro" /> : null}
        {state === 'BONUS_RESULT' ? <FreeSpinsResult key="fs-result" /> : null}
      </AnimatePresence>
    </>
  );
}
