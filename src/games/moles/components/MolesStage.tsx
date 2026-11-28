import { useEffect, useRef, useState } from 'react';
import {
  StageResultToast,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useIsDemoSession,
} from '../../core';
import { useMolesStore } from '../store/molesStore';
import { HOLE_COUNT, MAX_HITS, multiplierForStep, previewMoleHoles } from '../utils/moles';
import { playHammerSound } from '../utils/sound';
import {
  CoinBurst,
  HammerMallet,
  MiniMapBadge,
  MoleCharacter,
  MoleHoleClipDefs,
  HoleSvg,
} from './MoleGraphics';

export function MolesStatus() {
  const status = useMolesStore((s) => s.status);
  const streak = useMolesStore((s) => s.streak);
  const currentMultiplier = useMolesStore((s) => s.currentMultiplier);
  const lastResult = useMolesStore((s) => s.lastResult);

  if (status === 'playing') {
    if (streak === 0) {
      return (
        <StageStatus tone="info" live>
          Pick a Hole
        </StageStatus>
      );
    }
    return (
      <StageStatus tone="win" live>
        Hit {streak} ({formatMultiplier(currentMultiplier)})
      </StageStatus>
    );
  }

  if (status === 'won' && lastResult) {
    return (
      <StageStatus tone="win">
        Won ${formatMoney(lastResult.amount)}
      </StageStatus>
    );
  }

  if (status === 'lost') {
    return <StageStatus tone="loss">Empty Hole</StageStatus>;
  }

  return <StageStatus>Ready to Play</StageStatus>;
}

// How long the revealed wave stays up after a pick, and how long it takes to sink.
// After a hit the whole wave stays up ~800ms (as on Stake), then ducks down in ~160ms.
const REVEAL_HOLD_MS = 800;
const REVEAL_SINK_MS = 160;
// How long the previous round's moles take to duck away together when a new bet starts.
const EXIT_SINK_MS = 160;
// After a cashout one mole celebrates, hopping to a new random hole this often (as on Stake).
const CELEBRATE_HOP_MS = 1000;

// How long the hover hammer leans into a move between holes.
const HOVER_SWAY_MS = 320;

interface HammerAim {
  hole: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

// The cashout card sits over the centre hole, so the celebrating mole never
// pops up there (it would be hidden behind the card).
const WIN_CARD_HOLE = 3;
const CELEBRATION_HOLES = Array.from({ length: HOLE_COUNT }, (_, hole) => hole).filter(
  (hole) => hole !== WIN_CARD_HOLE,
);

const nextCelebrationHole = (current: number) => {
  const options = CELEBRATION_HOLES.filter((hole) => hole !== current);
  return options[Math.floor(Math.random() * options.length)]!;
};

const HOLE_POSITIONS = [
  'col-start-2 row-start-1',
  'col-start-4 row-start-1',
  'col-start-1 row-start-2',
  'col-start-3 row-start-2',
  'col-start-5 row-start-2',
  'col-start-2 row-start-3',
  'col-start-4 row-start-3',
];

export function MolesStage() {
  const isAuthed = useGameAuthed();
  const isDemo = useIsDemoSession();
  const status = useMolesStore((state) => state.status);
  const rawMoleHoles = useMolesStore((state) => state.moleHoles);
  const moleCount = useMolesStore((state) => state.moleCount);
  const moleHoles =
    status === 'ready' && rawMoleHoles.length !== moleCount
      ? previewMoleHoles(moleCount)
      : rawMoleHoles;
  const pickedHole = useMolesStore((state) => state.pickedHole);
  const isWhacking = useMolesStore((state) => state.isWhacking);
  const pickHole = useMolesStore((state) => state.pickHole);
  const steps = useMolesStore((state) => state.steps);
  const lastResult = useMolesStore((state) => state.lastResult);
  const streak = useMolesStore((state) => state.streak);
  // Every pick reveals the whole wave: all moles pop out of their holes while the
  // hammer strikes, then (on a hit) they sink back and the board is empty again.
  const [revealPhase, setRevealPhase] = useState<'idle' | 'up' | 'down'>('idle');
  const [waveKey, setWaveKey] = useState(0);
  // Moles left standing from the previous round duck back into their holes when
  // a new bet starts.
  const [exitingMoles, setExitingMoles] = useState<number[]>([]);
  const revealTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Cashout celebration: which hole the celebrating mole is in, and a counter that
  // restarts its animation on every hop.
  const [celebration, setCelebration] = useState<{ hole: number; hop: number } | null>(null);
  const celebrationHole = useRef<number | null>(null);
  // Hover hammer: one hammer for the whole board that glides from hole to hole
  // under the pointer (as on Stake), leaning into the move as it travels.
  const [aim, setAim] = useState<HammerAim | null>(null);
  const lastAim = useRef<HammerAim | null>(null);
  const swayRef = useRef<HTMLDivElement>(null);

  const aimAt = (hole: number, el: HTMLElement) =>
    setAim({ hole, left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });

  // The hover hammer is placed in pixels measured from the hole, so drop it
  // when the board resizes; the next hover re-measures.
  useEffect(() => {
    const clearAim = () => setAim(null);
    window.addEventListener('resize', clearAim);
    return () => window.removeEventListener('resize', clearAim);
  }, []);

  useEffect(() => {
    const prev = lastAim.current;
    lastAim.current = aim;
    // The sway layer only exists while the hover hammer is shown.
    if (!prev || !aim || prev.hole === aim.hole || !swayRef.current) return;
    playHammerSound();
    // Moving left swings the head further down, moving right lifts it.
    const lean = Math.max(-18, Math.min(18, ((prev.left - aim.left) / aim.width) * 14));
    swayRef.current?.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: `rotate(${lean}deg)`, offset: 0.4 },
        { transform: 'rotate(0deg)' },
      ],
      { duration: HOVER_SWAY_MS, easing: 'ease-out' },
    );
  }, [aim]);

  useEffect(() => {
    if (status !== 'won') return;
    const picked = useMolesStore.getState().pickedHole ?? 0;
    // Start where the last hit landed, unless that is under the cashout card
    let hole = picked === WIN_CARD_HOLE ? nextCelebrationHole(picked) : picked;
    let hop = 0;
    const show = () => {
      celebrationHole.current = hole;
      setCelebration({ hole, hop });
    };
    const first = setTimeout(show, 0);
    const interval = setInterval(() => {
      hole = nextCelebrationHole(hole);
      hop += 1;
      show();
    }, CELEBRATE_HOP_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [status]);

  useEffect(() => {
    const timers = revealTimers.current;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useMolesStore.subscribe((state, prev) => {
      // Mole count changed before a bet: moles leaving their hole duck into it
      // (the ones moving in rise out of theirs, see `is-arriving`).
      if (state.status === 'ready' && prev.moleHoles !== state.moleHoles) {
        clearTimeout(exitTimer);
        const shown =
          prev.status === 'won'
            ? celebrationHole.current === null
              ? []
              : [celebrationHole.current]
            : prev.status === 'playing'
              ? []
              : prev.moleHoles;
        celebrationHole.current = null;
        setExitingMoles(shown.filter((hole) => !state.moleHoles.includes(hole)));
        exitTimer = setTimeout(() => setExitingMoles([]), EXIT_SINK_MS);
      }
      if (state.status === 'playing' && prev.status !== 'playing') {
        clearTimeout(exitTimer);
        // After a cashout only the celebrating mole is on the board.
        const leaving =
          prev.status === 'won'
            ? celebrationHole.current === null
              ? []
              : [celebrationHole.current]
            : prev.moleHoles;
        celebrationHole.current = null;
        setExitingMoles(leaving);
        exitTimer = setTimeout(() => setExitingMoles([]), EXIT_SINK_MS);
      }
      if (!state.isWhacking || prev.isWhacking) return;
      timers.forEach(clearTimeout);
      setWaveKey((key) => key + 1);
      setRevealPhase('up');
      timers.splice(
        0,
        timers.length,
        setTimeout(() => setRevealPhase('down'), REVEAL_HOLD_MS),
        setTimeout(() => setRevealPhase('idle'), REVEAL_HOLD_MS + REVEAL_SINK_MS),
      );
    });
    return () => {
      unsubscribe();
      timers.forEach(clearTimeout);
      clearTimeout(exitTimer);
    };
  }, []);

  const showMoles = status === 'ready' || status === 'lost';
  const isCelebrating = status === 'won' && celebration !== null;
  const isRevealing = status === 'playing' && revealPhase !== 'idle';
  const canPick =
    status === 'playing' && (isAuthed || isDemo) && !isWhacking && !isRevealing && streak < MAX_HITS;
  const showHoverHammer = canPick && aim !== null;

  useEffect(() => {
    if (showHoverHammer) playHammerSound();
  }, [showHoverHammer]);

  // Bottom bar, as on Stake: one badge per pick of the current round, shown the
  // moment the hole is clicked (the wave is already known), then the next
  // multiplier while the round can continue.
  const pickBadges =
    isWhacking && pickedHole !== null
      ? [
        ...steps,
        {
          step: steps.length + 1,
          pickedHole,
          moleHoles,
          outcome: moleHoles.includes(pickedHole) ? ('win' as const) : ('loss' as const),
          multiplier: 0,
        },
      ]
      : steps;
  const showNextMultiplier = status === 'ready' || (status === 'playing' && streak < MAX_HITS);
  const nextMultiplier = multiplierForStep(moleCount, (status === 'playing' ? streak : 0) + 1);

  return (
    <div className="g-moles-stage-layout">
      <StageResultToast
        show={status === 'lost' && !!lastResult}
        resultKey={`moles-loss-${lastResult?.roundId}-${lastResult?.bet}`}
        tone="loss"
        label="Missed"
        value={`−$${formatMoney(lastResult?.bet ?? 0)}`}
        detail="0.00x"
      />

      {/* Main 7-hole game board */}
      <div className="g-moles-board-container" role="group" aria-label="Whack a mole holes">
        <MoleHoleClipDefs />
        <div
          className="g-moles-board"
          onPointerLeave={() => setAim(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setAim(null);
          }}
        >
          {Array.from({ length: HOLE_COUNT }, (_, index) => {
            const hasMole = moleHoles.includes(index);
            const isPicked = pickedHole === index;
            const isHitMole =
              isPicked && hasMole && status === 'playing' && (isWhacking || streak > 0);
            const isLaughingMole = status === 'lost' && hasMole && !isPicked;
            const isIdle = status === 'ready';
            const isExiting =
              exitingMoles.includes(index) &&
              ((status === 'playing' && !isRevealing) || (status === 'ready' && !hasMole));
            const showMole = ((showMoles || isRevealing) && hasMole) || isExiting;
            // After a hit the whole wave (hit mole included) ducks down together.
            const isWaveSinking = isRevealing && revealPhase === 'down';
            const isSinking = isExiting || (isWaveSinking && !isHitMole);
            const isCelebratingHole = isCelebrating && celebration.hole === index;

            return (
              <button
                key={index}
                type="button"
                className={cn(
                  'g-moles-hole',
                  HOLE_POSITIONS[index],
                  canPick && 'is-clickable',
                  isPicked && 'is-picked',
                  hasMole && showMoles && 'has-mole',
                )}
                onClick={() => canPick && pickHole(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') aimAt(index, event.currentTarget);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) aimAt(index, event.currentTarget);
                }}
                disabled={!canPick}
                aria-label={
                  showMoles && hasMole
                    ? `Hole ${index + 1}: contains mole`
                    : `Pick hole ${index + 1}`
                }
              >

                {/* Hole Base: The exact 3-path SVG provided by user */}
                <HoleSvg />

                {/* Mole character inside the hole */}
                {showMole ? (
                  <div key={waveKey} className="g-moles-mole-clip">
                    <div className="g-moles-mole-positioner">
                      <MoleCharacter
                        isHit={isHitMole}
                        isLaughing={isLaughingMole}
                        isIdle={isIdle && !isExiting}
                        isSinking={isSinking}
                        className={cn(
                          isHitMole && isWaveSinking && 'is-sinking',
                          // Preview moles rise out of the hole instead of popping in
                          isIdle && !isExiting && 'is-arriving',
                        )}
                      />
                    </div>
                  </div>
                ) : null}

                {/* Cashout: one mole pops up here, cheers in a shower of coins, ducks away */}
                {isCelebratingHole ? (
                  <div key={`celebrate-${celebration.hop}`} className="g-moles-mole-clip">
                    <div className="g-moles-mole-positioner">
                      <MoleCharacter isCelebrating />
                    </div>
                  </div>
                ) : null}

                {/* Cashout coins: in front of the mole, free to fly all round it */}
                {isCelebratingHole ? <CoinBurst key={`coins-${celebration.hop}`} /> : null}

                {/* Hammer: strikes the picked hole (taking over from the hover
                    hammer's resting pose), flies off after a hit, and stays on the
                    picked hole after a miss */}
                {isPicked && (isWhacking || isRevealing || status === 'lost') ? (
                  <HammerMallet
                    isWhacking={isWhacking}
                    className={cn(
                      hasMole ? 'is-hit-result' : 'is-miss-result',
                      status === 'playing' && !isWhacking && 'is-leaving',
                    )}
                  />
                ) : null}
              </button>
            );
          })}

          {/* Hover hammer: glides over the hole under the pointer while picking */}
          {showHoverHammer ? (
            <div
              className="g-moles-hover-hammer"
              style={{
                width: aim.width,
                height: aim.height,
                transform: `translate(${aim.left}px, ${aim.top}px)`,
              }}
              aria-hidden
            >
              <div ref={swayRef} className="g-moles-hover-hammer-sway">
                <HammerMallet className="is-hover" />
              </div>
            </div>
          ) : null}
        </div>

        {/* Cashout popup in the middle of the board, as on Stake */}
        {status === 'won' && lastResult ? (
          <div key={lastResult.roundId} className="g-moles-win-card" role="status">
            <div className="g-moles-win-card-multiplier">{formatMultiplier(lastResult.multiplier)}</div>
            <div className="g-moles-win-card-divider" />
            <div className="g-moles-win-card-amount">${formatMoney(lastResult.amount)}</div>
          </div>
        ) : null}
      </div>

      {/* Bottom bar: this round's picks (green hit / red miss) + next multiplier */}
      <div className="g-moles-bottom-bar" aria-label="Picks this round">
        <div className="g-moles-minimap-list">
          {pickBadges.map((pick) => (
            <MiniMapBadge
              key={pick.step}
              pickedHole={pick.pickedHole}
              outcome={pick.outcome}
              moleHoles={pick.moleHoles}
              isDimmed={status === 'lost' && pick.outcome === 'win'}
              isCashedOut={status === 'won'}
            />
          ))}
          {showNextMultiplier ? (
            <div className="g-moles-next-pill" aria-label="Next multiplier">
              <svg viewBox="0 0 16 16" className="g-moles-next-pill-icon" aria-hidden>
                <path d="M1 8h9M7 4.5 10.5 8 7 11.5M14 3v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {formatMultiplier(nextMultiplier)}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
