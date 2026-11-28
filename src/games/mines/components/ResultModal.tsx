import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import {
  GameButton,
  GameHeading,
  GameModal,
  GameParagraph,
  cn,
  formatMoney,
  formatMultiplier,
} from '../../core';
import { ProvablyFairModal } from '../../core/fair';
import { minesRoundSnapshot } from '../fair';
import { useMinesStore } from '../store/minesStore';

/** End-of-round dialog (cash out / bust). Escape, Enter, backdrop or button closes it. */
export function ResultModal() {
  const open = useMinesStore((s) => s.showResultModal);
  const result = useMinesStore((s) => s.lastResult);
  const history = useMinesStore((s) => s.history);
  const dismiss = useMinesStore((s) => s.dismissResult);
  const [fairModalOpen, setFairModalOpen] = useState(false);

  const targetRound = result?.roundId
    ? history.find((r) => r.id === result.roundId) ?? history[0]
    : history[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  const isWin = result?.kind === 'win';

  return (
    <GameModal open={open && !!result} onClose={dismiss} size="sm" className="text-center">
      {result ? (
        <div className="flex flex-col gap-4 py-2">
          <div className="relative">
            {isWin ? <Sparkles /> : null}
            <motion.div
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <GameHeading as="span" variant="eyebrow">
                {isWin ? 'You Cashed Out' : 'Busted'}
              </GameHeading>
            </motion.div>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', damping: 14 }}
            >
              <GameHeading
                as="div"
                variant="result"
                className={cn(
                  'mt-3 text-(length:--g-text-5xl) [line-height:var(--tw-leading,var(--g-lh-5xl))] frame-sm:text-(length:--g-text-6xl) frame-sm:[line-height:var(--tw-leading,var(--g-lh-6xl))]',
                  isWin ? 'text-(--g-success)' : 'text-(--g-danger)',
                )}
              >
                {isWin ? `+$${formatMoney(result.amount)}` : `−$${formatMoney(result.amount)}`}
              </GameHeading>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.3 }}
            >
              <GameParagraph variant="stat" className="mt-2">
                {isWin
                  ? `${formatMultiplier(result.multiplier)} after ${result.picks} pick${result.picks === 1 ? '' : 's'}`
                  : `Hit a mine on pick #${result.picks + 1}`}
              </GameParagraph>
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Stat label="Mines" value={String(result.mines)} />
            <Stat label="Picks" value={String(result.picks)} />
            <Stat label="Multiplier" value={formatMultiplier(result.multiplier)} />
          </div>

          <div className="flex flex-col gap-2">
            <GameButton
              variant={isWin ? 'bet' : 'secondary'}
              size="bet"
              onClick={dismiss}
              autoFocus
            >
              {isWin ? 'Play Again' : 'Try Again'}
            </GameButton>

            {targetRound ? (
              <GameButton
                variant="ghost"
                size="sm"
                onClick={() => setFairModalOpen(true)}
                className="flex items-center justify-center gap-1.5 text-xs text-(--g-muted) hover:text-(--g-fg)"
              >
                <ShieldCheck className="size-4 text-(--g-success)" />
                <span>Verify Provably Fair</span>
              </GameButton>
            ) : null}
          </div>
        </div>
      ) : null}

      {fairModalOpen && targetRound ? (
        <ProvablyFairModal
          snapshot={minesRoundSnapshot(targetRound)}
          open={fairModalOpen}
          onClose={() => setFairModalOpen(false)}
        />
      ) : null}
    </GameModal>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-(--g-radius) bg-(--g-surface-2) px-2 py-2.5">
      <GameHeading as="span" variant="eyebrow" className="text-(length:--g-text-2xs)">
        {label}
      </GameHeading>
      <span className="text-(length:--g-text-base) [line-height:var(--tw-leading,var(--g-lh-base))] font-bold tabular-nums text-(--g-fg)">{value}</span>
    </div>
  );
}

function Sparkles() {
  const dots = Array.from({ length: 14 });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((_, i) => {
        const left = `${(i * 137) % 100}%`;
        const top = `${(i * 53) % 90}%`;
        const size = 4 + ((i * 7) % 5);
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 6, scale: 0 }}
            animate={{ opacity: [0, 1, 0], y: [-2, -22], scale: [0, 1, 0.6] }}
            transition={{
              duration: 1.4,
              delay: 0.1 + i * 0.05,
              repeat: Infinity,
              repeatDelay: 1.2,
            }}
            style={{ left, top, width: size, height: size }}
            className="absolute rounded-full bg-(--g-success)"
          />
        );
      })}
    </div>
  );
}
