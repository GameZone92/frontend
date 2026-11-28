import { motion, useReducedMotion } from 'framer-motion';
import {
  GameTag,
  PlayingCardBack,
  cn,
  useSkinNumber,
  type GameTagTone,
} from '../../core';
import type { RpsMove, RpsOutcome } from '../types';
import '../skin.css';
import { RpsHand, type RpsHandSide } from './RpsHand';

/** Card box shared by faces, backs and empty slots (88:100, as in the original art). */
export const RPS_CARD_SIZE =
  'h-16 w-14 rounded-[calc(var(--g-radius)*var(--g-radius-scale,1))] frame-sm:h-[86px] frame-sm:w-[76px] frame-md:h-[100px] frame-md:w-[88px]';

interface RpsCardFaceProps {
  move: RpsMove;
  side: RpsHandSide;
  /** Ring colour; none while the throw is undecided. */
  outcome?: RpsOutcome;
  className?: string;
}

export function RpsCardFace({
  move,
  side,
  outcome,
  className,
}: RpsCardFaceProps) {
  return (
    <div
      data-outcome={outcome}
      className={cn(
        'g-rps-card relative grid shrink-0 place-items-center p-1.5 frame-sm:p-2',
        RPS_CARD_SIZE,
        className,
      )}
    >
      <RpsHand move={move} side={side} className="size-full" />
    </div>
  );
}

export function RpsCardSlot({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('g-rps-slot shrink-0', RPS_CARD_SIZE, className)}
    />
  );
}

interface RpsOpponentCardProps {
  /** Face-down while null; setting it turns the card over. */
  move: RpsMove | null;
  outcome?: RpsOutcome;
  className?: string;
}

/**
 * The opponent's card, hinged on the Y axis like `FlipCard3D`. It always turns
 * over (whatever `--g-flip-mode` says), as the reveal is the point of the throw.
 */
export function RpsOpponentCard({
  move,
  outcome,
  className,
}: RpsOpponentCardProps) {
  const reduce = useReducedMotion();
  const perspective = useSkinNumber('--g-perspective', 900);
  const depth = useSkinNumber('--g-depth-scale', 1);
  const faceUp = move != null;
  const dur = reduce ? 0 : 0.45;
  const hide = {
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  } as const;

  const face = move ? (
    <RpsCardFace move={move} side="opponent" outcome={outcome} />
  ) : (
    <RpsCardSlot />
  );
  const back = <PlayingCardBack size="sm" className={RPS_CARD_SIZE} />;

  return (
    <motion.div
      className={cn('relative shrink-0', className)}
      style={{
        transformStyle: 'preserve-3d',
        transformPerspective: perspective,
      }}
      initial={false}
      animate={{
        rotateY: faceUp ? 0 : 180,
        y: faceUp && !reduce ? [0, -10 * depth, 0] : 0,
      }}
      transition={{
        rotateY: { duration: dur, ease: [0.45, 0, 0.2, 1] },
        y: { duration: dur, times: [0, 0.4, 1], ease: 'easeOut' },
      }}
    >
      <div style={hide}>{face}</div>
      <div
        className="absolute inset-0"
        style={{ ...hide, transform: 'rotateY(180deg)' }}
      >
        {back}
      </div>
    </motion.div>
  );
}

const OUTCOME_TONE: Record<RpsOutcome, GameTagTone> = {
  win: 'win',
  draw: 'gold',
  loss: 'loss',
};

interface RpsMultiplierPillProps {
  label: string;
  /** Settled throw (coloured by outcome), `next` (the value a win pays now) or `ahead` (later steps). */
  state: RpsOutcome | 'next' | 'ahead';
}

/** The multiplier between the two cards of a column. */
export function RpsMultiplierPill({ label, state }: RpsMultiplierPillProps) {
  if (state === 'next') {
    return (
      <span className="rounded-full bg-(--g-fg) px-2 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-bg) frame-sm:text-(length:--g-text-xs)">
        {label}
      </span>
    );
  }
  if (state === 'ahead') {
    return (
      <span className="rounded-full bg-(--g-surface-3) px-2 py-1 text-(length:--g-text-2xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold tabular-nums text-(--g-muted) opacity-60 frame-sm:text-(length:--g-text-xs)">
        {label}
      </span>
    );
  }
  return (
    <GameTag
      variant="result"
      tone={OUTCOME_TONE[state]}
      className="rounded-full tabular-nums"
    >
      {label}
    </GameTag>
  );
}
