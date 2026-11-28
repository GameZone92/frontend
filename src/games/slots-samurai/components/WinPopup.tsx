import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn, formatMoney } from '../../core';
import { winTier } from '../animation/animationManager';
import { slotEngine } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { TokenIcon } from './TokenIcon';

const CONFIG = slotEngine.config;

/** How long the result card stays up (it also goes as soon as the next spin starts). */
const WIN_POPUP_MS = 2200;
const LOSS_POPUP_MS = 1300;

/**
 * Result card centred on the board after every spin: a neon-green card with the
 * win multiplier and the amount for a win, a quiet grey "No win" for a losing
 * paid spin. Big / Mega / Epic wins and the bonus screens have their own
 * overlays, so it stays out of their way; losing free spins cost nothing and
 * play back to back, so they show no card. Rendered inside the board, above the
 * symbols and the winning lines.
 */
export function SpinResultPopup() {
  const round = useSlotsSamuraiStore((s) => s.game.current);
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const spinNo = useSlotsSamuraiStore((s) => s.spinNo);
  const [expired, setExpired] = useState<string | null>(null);

  const id = round?.id ?? null;
  const win = (round?.win ?? 0) > 0;
  const x = round && round.bet > 0 ? round.win / round.bet : 0;
  const tier = winTier(x, CONFIG.winTiers);
  // Only spins played on this page (not a result restored after a reload), once settled and on show.
  const settled = spinNo > 0 && !!round?.credited && (state === 'IDLE' || state === 'WIN_PRESENTATION' || state === 'FREE_SPINS');
  const relevant = settled && tier !== 'big' && tier !== 'mega' && tier !== 'epic' && (win || round?.mode === 'base');
  const show = relevant && expired !== id;

  useEffect(() => {
    if (!show || !id) return undefined;
    const t = window.setTimeout(() => setExpired(id), win ? WIN_POPUP_MS : LOSS_POPUP_MS);
    return () => window.clearTimeout(t);
  }, [show, id, win]);

  return (
    <div className="ss-result-layer" aria-live="polite">
      <AnimatePresence>
        {show && round ? (
          <motion.div
            key={round.id}
            role="status"
            className={cn('ss-result', win ? 'is-win' : 'is-loss')}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          >
            {win ? (
              <>
                <span className="ss-result-x">
                  {x.toFixed(2)}
                  <small>×</small>
                </span>
                <span className="ss-result-rule" aria-hidden />
                <span className="ss-result-amount">
                  ${formatMoney(round.win)}
                  <TokenIcon />
                </span>
              </>
            ) : (
              <>
                <span className="ss-result-label">No win</span>
                <span className="ss-result-rule" aria-hidden />
                <span className="ss-result-amount">−${formatMoney(round.cost)}</span>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
