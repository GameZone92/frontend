import { useState } from 'react';
import { motion } from 'framer-motion';
import { AuthPromptHost, StageStatus, cn, formatMultiplier, useGameAuthed } from '../../core';
import { useMinesStore } from '../store/minesStore';
import { GRID_SIZE } from '../utils/mines';
import '../skin.css';
import { MinesTile, type TileVisual } from './MinesTile';
import { ResultModal } from './ResultModal';

/** READY / PLAYING / WIN / BUST pill for the stage header. */
export function MinesStatus() {
  const status = useMinesStore((s) => s.status);
  const picks = useMinesStore((s) => s.revealed.length);
  const mineCount = useMinesStore((s) => s.mineCount);
  if (status === 'playing') {
    return (
      <StageStatus tone="info" live>
        {picks === 0 ? `${mineCount} mines` : `${picks} safe`}
      </StageStatus>
    );
  }
  if (status === 'won') return <StageStatus tone="win">Win</StageStatus>;
  if (status === 'lost') return <StageStatus tone="loss">Bust</StageStatus>;
  return <StageStatus>Ready</StageStatus>;
}

function Readout({ label, value, tone }: { label: string; value: string; tone?: 'danger' }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5">
      <span className="text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] text-(--g-muted)">
        {label}
      </span>
      <span
        className={cn(
          'text-(length:--g-text-base) [line-height:var(--tw-leading,var(--g-lh-base))] font-bold tabular-nums frame-sm:text-(length:--g-text-lg) frame-sm:[line-height:var(--tw-leading,var(--g-lh-lg))]',
          tone === 'danger' ? 'text-[color:var(--g-mines-danger,var(--g-danger))]' : 'text-(--g-fg)',
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function MinesStage() {
  const isAuthed = useGameAuthed();
  const status = useMinesStore((s) => s.status);
  const mines = useMinesStore((s) => s.mines);
  const revealed = useMinesStore((s) => s.revealed);
  const detonatedAt = useMinesStore((s) => s.detonatedAt);
  const autoPicking = useMinesStore((s) => s.autoPicking);
  const isHydrating = useMinesStore((s) => s.isHydrating);
  const isSubmitting = useMinesStore((s) => s.isSubmitting);
  const reveal = useMinesStore((s) => s.revealTile);
  const mineCount = useMinesStore((s) => s.mineCount);
  const currentMultiplier = useMinesStore((s) => s.currentMultiplier);
  const nextMultiplier = useMinesStore((s) => s.nextMultiplier);

  const [authOpen, setAuthOpen] = useState(false);

  const isOver = status === 'won' || status === 'lost';
  const minesSet = new Set(mines);
  const revealedSet = new Set(revealed);

  const visualFor = (i: number): TileVisual => {
    if (isOver) {
      if (i === detonatedAt) return 'mine-detonated';
      if (minesSet.has(i)) return 'mine-revealed';
      if (revealedSet.has(i)) return 'safe';
      return 'safe-faded';
    }
    if (revealedSet.has(i)) return 'safe';
    return 'hidden';
  };

  const isPlaying = status === 'playing';
  const tileDisabled = !isAuthed || isHydrating || isSubmitting || !isPlaying || autoPicking;

  const handleTileClick = (idx: number) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    void reveal(idx);
  };

  return (
    <>
      <div className="flex w-full max-w-[min(300px,84vw)] flex-col items-center gap-4 frame-sm:max-w-[460px] frame-sm:gap-5">
        <motion.div
          layout
          className={cn(
            'g-mines-tray w-full p-3 frame-sm:p-4',
            status === 'lost' && 'g-anim-shake',
          )}
        >
          <div className="grid grid-cols-5 gap-2 frame-sm:gap-3">
            {Array.from({ length: GRID_SIZE }).map((_, i) => {
              const visual = visualFor(i);
              const delay =
                isOver && visual !== 'safe' && visual !== 'mine-detonated'
                  ? Math.min(0.4, 0.02 * Math.abs(i - (detonatedAt ?? 12)))
                  : 0;
              return (
                <MinesTile
                  key={i}
                  index={i}
                  visual={visual}
                  disabled={tileDisabled}
                  delay={delay}
                  onClick={handleTileClick}
                />
              );
            })}
          </div>
        </motion.div>

        <div className="g-glass g-mines-strip mb-2 flex w-full items-stretch justify-between rounded-(--g-radius-lg) px-4 py-2.5 frame-sm:px-6">
          <Readout label="Gems" value={`${revealed.length}/${GRID_SIZE - mineCount}`} />
          <span aria-hidden className="mx-3 w-px self-stretch bg-(--g-fg)/10" />
          <Readout
            label={isPlaying ? 'Next' : 'Multiplier'}
            value={formatMultiplier(isPlaying ? nextMultiplier : currentMultiplier)}
          />
          <span aria-hidden className="mx-3 w-px self-stretch bg-(--g-fg)/10" />
          <Readout label="Mines" value={String(mineCount)} tone="danger" />
        </div>
      </div>

      <ResultModal />
      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
