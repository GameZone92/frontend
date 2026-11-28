import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  FlipCard3D,
  GameAsset,
  GameParagraph,
  PlayingCardBack,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  useGameAuthed,
} from '../../core';
import { useHiloStore } from '../store/hiloStore';
import type { HiloOption, HiloPick } from '../types';
import { chanceFor, pickEnabled, rankLabel, stepMultiplier } from '../utils/hilo';
import { HiloRunTrail } from './HiloRunTrail';

const fmtMult = (n: number) => `${n.toFixed(2)}x`;

/** READY / PLAYING / WIN / BUST pill for the stage header. */
export function HiloStatus() {
  const status = useHiloStore((s) => s.status);
  const lastResult = useHiloStore((s) => s.lastResult);
  if (status === 'playing') {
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

function ArrowIcon({ up }: { up: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7 drop-shadow-[0_calc(2px*var(--g-edge-scale,1))_0_oklch(0_0_0/calc(0.25*var(--g-shadow,1)))] @2xl:size-9"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={up ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} />
    </svg>
  );
}

interface PickButtonProps {
  side: HiloPick;
  rank: number;
  disabled: boolean;
  option?: HiloOption;
  onClick: () => void;
  className?: string;
}

/** Big extruded Higher / Lower tile flanking the card. */
function PickButton({ side, rank, disabled, option, onClick, className }: PickButtonProps) {
  const enabled = option ? option.isAvailable : pickEnabled(rank, side);
  const mult = option ? option.multiplier : stepMultiplier(rank, side);
  const chance = option ? option.winChance / 100 : chanceFor(rank, side);
  const isHigher = side === 'higher';
  const off = disabled || !enabled;

  return (
    <Tile3D
      tone={isHigher ? 'success' : 'danger'}
      lift={8}
      radius={16}
      state={off ? 'dim' : 'idle'}
      onClick={onClick}
      disabled={off}
      className={cn(
        'flex h-[80px] w-full flex-col items-center justify-center gap-0.5 px-2 frame-sm:h-[104px] @2xl:h-[176px] @2xl:max-w-[168px]',
        isHigher ? 'text-(--g-success-fg)' : 'text-(--g-primary-fg)',
        className,
      )}
    >
      <span className="relative">
        {/* slot art: square, drawn in currentColor or full colour (e.g. 96x96) */}
        <GameAsset
          slot={isHigher ? 'hilo-higher' : 'hilo-lower'}
          data={{ side }}
          className="size-6 frame-sm:size-7 @2xl:size-9"
          fallback={<ArrowIcon up={isHigher} />}
        />
      </span>
      <span className="relative text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] @2xl:text-(length:--g-text-xs) @2xl:[line-height:var(--tw-leading,var(--g-lh-xs))]">
        {isHigher ? 'Higher' : 'Lower'} {isHigher ? '≥' : '≤'} {rankLabel(rank)}
      </span>
      <span className="relative font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold tabular-nums leading-none frame-sm:text-(length:--g-text-2xl) @2xl:mt-1 @2xl:text-(length:--g-text-4xl)">
        {fmtMult(mult)}
      </span>
      <span className="relative text-(length:--g-text-2xs) font-semibold tabular-nums opacity-80 frame-max-sm:sr-only">
        {(chance * 100).toFixed(1)}% chance
      </span>
    </Tile3D>
  );
}

/** Face-down deck behind the card: three backs, slightly rotated. */
function DeckStack() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-[-72px] top-5 h-52 w-36 origin-center rotate-[calc(-8deg*var(--g-tilt,1))] scale-[0.55] frame-sm:left-[-102px] frame-sm:top-9 frame-sm:h-72 frame-sm:w-[206px]"
    >
      {/* slot art: the whole stacked deck, 11:16 (e.g. 440x640) */}
      <GameAsset
        slot="hilo-deck"
        className="absolute inset-0 size-full"
        fallback={[2, 1, 0].map((i) => (
          <div key={i} className="absolute inset-0" style={{ transform: `translate(${-i * 7}px, ${i * 5}px)` }}>
            <PlayingCardBack size="xl" className="size-full" />
          </div>
        ))}
      />
    </div>
  );
}

/** The next card slot: a face-down card waiting to be turned. */
function NextSlot({ active }: { active: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute right-[-72px] top-5 h-52 w-36 origin-center rotate-[calc(8deg*var(--g-tilt,1))] scale-[0.55] transition-opacity duration-300 frame-sm:right-[-102px] frame-sm:top-9 frame-sm:h-72 frame-sm:w-[206px]',
        active ? 'opacity-100' : 'opacity-60',
      )}
    >
      <PlayingCardBack size="xl" className="size-full" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="rounded-full bg-[color-mix(in_oklab,var(--g-bg)_45%,transparent)] px-4 py-2 font-(family-name:--g-font-heading) text-(length:--g-text-7xl) font-bold leading-none text-(--g-fg)/85">
          ?
        </span>
      </span>
    </div>
  );
}

export function HiloStage() {
  const isAuthed = useGameAuthed();
  const reduce = useReducedMotion();
  const status = useHiloStore((s) => s.status);
  const currentCard = useHiloStore((s) => s.currentCard);
  const multiplier = useHiloStore((s) => s.multiplier);
  const steps = useHiloStore((s) => s.steps);
  const bet = useHiloStore((s) => s.bet);
  const lastResult = useHiloStore((s) => s.lastResult);
  const pick = useHiloStore((s) => s.pick);
  const skip = useHiloStore((s) => s.skip);
  const options = useHiloStore((s) => s.options);

  const [authOpen, setAuthOpen] = useState(false);

  const isPlaying = status === 'playing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';
  const isLoss = showResult && !isWin;

  const handlePick = (side: HiloPick) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (!isPlaying) return;
    pick(side);
  };

  const cashOutPayout = bet * multiplier;

  const subtitle = isPlaying
    ? steps === 0
      ? 'Pick Higher or Lower — ties favour your side'
      : `Compounded ${fmtMult(multiplier)} · $${formatMoney(cashOutPayout)} on cash-out`
    : showResult
      ? isWin
        ? `Cashed out at ${fmtMult(lastResult.multiplier)} after ${lastResult.steps} step${lastResult.steps === 1 ? '' : 's'}`
        : `Busted after ${lastResult.steps} step${lastResult.steps === 1 ? '' : 's'}`
      : 'Place a bet to start — your starting card is shown above';

  return (
    <>
      {/* danger light over the scene after a bust */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 transition-opacity duration-500"
        style={{
          opacity: isLoss ? 1 : 0,
          background:
            'radial-gradient(ellipse 65% 60% at 50% 45%, color-mix(in oklab, var(--g-danger) calc(24% * var(--g-glow, 1)), transparent), color-mix(in oklab, var(--g-danger) calc(8% * var(--g-glow, 1)), oklch(0 0 0 / calc(0.35 * var(--g-shadow, 1)))) 100%)',
        }}
      />

      <div className="@container relative flex w-full max-w-[760px] flex-1 flex-col items-center justify-center gap-3">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-4 frame-sm:gap-y-5 @2xl:gap-x-[92px]">
          {/* hero card with deck on the left and the next slot on the right */}
          <div className="relative col-span-3 row-start-1 justify-self-center @2xl:col-span-1 @2xl:col-start-2">
            <DeckStack />
            <NextSlot active={isPlaying} />
            <div className="relative h-52 w-36 frame-sm:h-72 frame-sm:w-[206px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={currentCard.id}
                  className="absolute inset-0"
                  exit={{ opacity: 0, x: -36, rotate: -5, transition: { duration: 0.22 } }}
                >
                  <motion.div
                    animate={isLoss && !reduce ? { x: [0, -12, 12, -9, 9, -4, 0] } : { x: 0 }}
                    transition={{ duration: 0.5, delay: 0.55 }}
                  >
                    <FlipCard3D
                      size="xl"
                      enter="flip"
                      state={isLoss ? 'loss' : showResult ? 'win' : 'none'}
                      rank={rankLabel(currentCard.rank)}
                      suit={currentCard.suit}
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <PickButton
            side="higher"
            rank={currentCard.rank}
            disabled={!isPlaying}
            option={options?.find((o) => o.action === 'HIGHER')}
            onClick={() => handlePick('higher')}
            className="row-start-2 col-start-1 justify-self-end @2xl:row-start-1"
          />

          <Tile3D
            tone="neutral"
            lift={5}
            radius={10}
            state={isPlaying ? 'idle' : 'dim'}
            onClick={skip}
            disabled={!isPlaying}
            aria-label="Skip card (free re-roll)"
            title="Skip card"
            className="row-start-2 col-start-2 flex h-12 w-12 flex-col frame-sm:h-14 frame-sm:w-14 items-center justify-center gap-0.5 text-(--g-fg) @2xl:h-10 @2xl:w-auto @2xl:flex-row @2xl:gap-2 @2xl:px-5"
          >
            {/* slot art: square (e.g. 64x64) */}
            <GameAsset
              slot="hilo-skip"
              className="relative size-4"
              fallback={
                <svg
                  viewBox="0 0 24 24"
                  className="relative size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M5 4l8 8-8 8" />
                  <path d="M14 4l8 8-8 8" />
                </svg>
              }
            />
            <span className="relative text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] @2xl:text-(length:--g-text-2xs)">
              Skip
            </span>
          </Tile3D>

          <PickButton
            side="lower"
            rank={currentCard.rank}
            disabled={!isPlaying}
            option={options?.find((o) => o.action === 'LOWER')}
            onClick={() => handlePick('lower')}
            className="row-start-2 col-start-3 justify-self-start @2xl:row-start-1"
          />
        </div>

        <GameParagraph variant="hint" className="flex min-h-8 max-w-[440px] items-center text-center">
          {subtitle}
        </GameParagraph>

        <HiloRunTrail className="max-w-[640px]" />
      </div>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.steps}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `@ ${fmtMult(lastResult?.multiplier ?? 0)}` : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
