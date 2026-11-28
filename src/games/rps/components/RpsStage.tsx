import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  formatMoney,
  formatMultiplier,
  useCompactStage,
  useGameAuthed,
} from '../../core';
import { useRpsStore, type RpsState } from '../store/rpsStore';
import type { RpsMove, RpsThrow } from '../types';
import {
  RPS_MOVES,
  moveLabel,
  multiplierFor,
  winsAfterEach,
} from '../utils/rps';
import {
  RpsCardFace,
  RpsCardSlot,
  RpsMultiplierPill,
  RpsOpponentCard,
} from './RpsCard';
import { RpsHand } from './RpsHand';

/** Ready / Playing / Win / Bust pill for the stage header. */
export function RpsStatus() {
  const status = useRpsStore((s) => s.status);
  const lastResult = useRpsStore((s) => s.lastResult);
  if (status !== 'idle') {
    return (
      <StageStatus tone="info" live>
        Playing
      </StageStatus>
    );
  }
  if (!lastResult) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Bust</StageStatus>
  );
}

type Column =
  | { kind: 'thrown'; t: RpsThrow; winsAfter: number }
  | { kind: 'current'; pending: RpsState['pending']; wins: number }
  | { kind: 'ahead'; wins: number }
  | { kind: 'empty' };

/** One column of the track: opponent card, multiplier, player card. */
function TrackColumn({ col }: { col: Column }) {
  const reduce = useReducedMotion();

  if (col.kind === 'empty') {
    return (
      <div className="flex flex-col items-center gap-3 opacity-50">
        <RpsCardSlot />
        <span className="h-6" />
        <RpsCardSlot />
      </div>
    );
  }

  if (col.kind === 'thrown') {
    const { t, winsAfter } = col;
    return (
      <div className="flex flex-col items-center gap-3">
        <RpsOpponentCard move={t.opponent} outcome={t.outcome} />
        <RpsMultiplierPill
          state={t.outcome}
          label={
            t.outcome === 'loss'
              ? formatMultiplier(0)
              : formatMultiplier(multiplierFor(winsAfter))
          }
        />
        <RpsCardFace move={t.player} side="player" outcome={t.outcome} />
      </div>
    );
  }

  if (col.kind === 'ahead') {
    return (
      <div className="flex flex-col items-center gap-3 opacity-60">
        <RpsOpponentCard move={null} />
        <RpsMultiplierPill
          state="ahead"
          label={formatMultiplier(multiplierFor(col.wins))}
        />
        <RpsCardSlot />
      </div>
    );
  }

  const { pending, wins } = col;
  return (
    <div className="flex flex-col items-center gap-3">
      <RpsOpponentCard move={pending?.opponent ?? null} />
      <RpsMultiplierPill
        state="next"
        label={formatMultiplier(multiplierFor(wins + 1))}
      />
      <div className="relative">
        <RpsCardSlot />
        <AnimatePresence>
          {pending ? (
            <motion.div
              key={pending.player}
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, y: 48, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            >
              <RpsCardFace move={pending.player} side="player" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * The run as a strip of columns centred on the throw in play. Only a window
 * around it is rendered; columns keep their index as key, so a settled throw
 * slides left as the next one comes in.
 */
function RpsTrack() {
  const compact = useCompactStage();
  const status = useRpsStore((s) => s.status);
  const throws = useRpsStore((s) => s.throws);
  const pending = useRpsStore((s) => s.pending);
  const wins = useRpsStore((s) => s.wins);

  const live = status !== 'idle';
  // After a run ends the last throw stays centred; before the first run, the first slot.
  const focus = live || throws.length === 0 ? throws.length : throws.length - 1;
  const reach = compact ? 2 : 3;

  const winsAfter = winsAfterEach(throws);

  const columnAt = (i: number): Column => {
    if (i < 0) return { kind: 'empty' };
    const t = throws[i];
    if (t) return { kind: 'thrown', t, winsAfter: winsAfter[i] ?? 0 };
    if (i === throws.length && (live || throws.length === 0)) {
      return { kind: 'current', pending: live ? pending : null, wins };
    }
    if (live || throws.length === 0)
      return { kind: 'ahead', wins: wins + 1 + (i - throws.length) };
    return { kind: 'empty' };
  };

  const indexes = Array.from(
    { length: reach * 2 + 1 },
    (_, k) => focus - reach + k,
  );

  return (
    <div className="w-full overflow-hidden py-2">
      <div className="flex justify-center gap-2 frame-sm:gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {indexes.map((i) => (
            <motion.div
              key={i}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                layout: { duration: 0.3, ease: 'easeOut' },
                opacity: { duration: 0.2 },
              }}
            >
              <TrackColumn col={columnAt(i)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface MoveButtonProps {
  move: RpsMove;
  disabled: boolean;
  chosen: boolean;
  onPick: (move: RpsMove) => void;
}

function MoveButton({ move, disabled, chosen, onPick }: MoveButtonProps) {
  return (
    <Tile3D
      tone="accent"
      lift={6}
      radius={16}
      state={chosen ? 'pressed' : disabled ? 'dim' : 'idle'}
      disabled={disabled}
      onClick={() => onPick(move)}
      aria-label={moveLabel(move)}
      title={moveLabel(move)}
      className="flex w-20 flex-col items-center gap-1 px-2 pt-2 pb-1.5 text-(--g-primary-fg) frame-sm:w-24 shadow-none!"
    >
      <span className="relative grid size-12 place-items-center rounded-(--g-radius) bg-(--g-surface-2) p-1.5 frame-sm:size-14">
        <RpsHand move={move} side="player" className="size-full" />
      </span>
      <span className="relative text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold">
        {moveLabel(move)}
      </span>
    </Tile3D>
  );
}

export function RpsStage() {
  const isAuthed = useGameAuthed();
  const status = useRpsStore((s) => s.status);
  const pending = useRpsStore((s) => s.pending);
  const wins = useRpsStore((s) => s.wins);
  const bet = useRpsStore((s) => s.bet);
  const betInput = useRpsStore((s) => s.betInput);
  const multiplier = useRpsStore((s) => s.multiplier);
  const lastResult = useRpsStore((s) => s.lastResult);
  const play = useRpsStore((s) => s.play);
  const isBusy = useRpsStore(
    (s) => s.status === 'revealing' || s.isSubmitting || s.isHydrating,
  );

  const [authOpen, setAuthOpen] = useState(false);

  const isPlaying = status === 'playing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const handlePick = (move: RpsMove) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    void play(move);
  };

  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? '' : 's'}`;

  const hint =
    status === 'revealing' && pending
      ? `You threw ${moveLabel(pending.player).toLowerCase()}…`
      : isPlaying
        ? wins === 0
          ? 'Win a throw to unlock cash-out. A draw is a free rethrow.'
          : `$${formatMoney(bet * multiplier)} on cash-out · next win pays ${formatMultiplier(multiplierFor(wins + 1))}`
        : showResult
          ? isWin
            ? `Cashed out at ${formatMultiplier(lastResult.multiplier)} after ${plural(lastResult.wins, 'win')}`
            : `Busted after ${plural(lastResult.wins, 'win')}`
          : `Pick a hand to bet $${formatMoney(betInput)} and throw`;

  return (
    <>
      <div className="relative flex w-full max-w-[760px] flex-1 flex-col items-center justify-center gap-4 frame-sm:gap-6">
        <RpsTrack />

        <div className="g-rps-tray flex items-end justify-center gap-3 rounded-(--g-radius-lg) px-4 pt-3 pb-4 frame-sm:gap-6 frame-sm:px-6">
          {RPS_MOVES.map((move) => (
            <MoveButton
              key={move}
              move={move}
              chosen={status === 'revealing' && pending?.player === move}
              disabled={isBusy}
              onPick={handlePick}
            />
          ))}
        </div>

        <GameParagraph
          variant="hint"
          tone="muted"
          className="flex min-h-8 max-w-[440px] items-center text-center"
        >
          {hint}
        </GameParagraph>
      </div>

      <StageResultToast
        show={showResult}
        resultKey={lastResult?.id ?? 'none'}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={
          isWin
            ? `@ ${formatMultiplier(lastResult?.multiplier ?? 0)}`
            : undefined
        }
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
