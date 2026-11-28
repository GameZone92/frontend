import {
  GameButton,
  GameSegmented,
  PlayButton,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useStellarRushStore } from '../store/stellarRushStore';
import { StellarRushBetField } from './StellarRushBetField';
import { DIFFICULTY_CONFIGS } from '../utils/stellarRush';
import type { StellarRushDifficulty } from '../types';

export function StellarRushControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const bet = useStellarRushStore((s) => s.bet);
  const setBet = useStellarRushStore((s) => s.setBet);
  const difficulty = useStellarRushStore((s) => s.difficulty);
  const setDifficulty = useStellarRushStore((s) => s.setDifficulty);
  const status = useStellarRushStore((s) => s.status);
  const currentStep = useStellarRushStore((s) => s.currentStep);
  const currentMultiplier = useStellarRushStore((s) => s.currentMultiplier);
  const nextMultiplier = useStellarRushStore((s) => s.nextMultiplier);
  const isTravelling = useStellarRushStore((s) => s.isTravelling);
  const error = useStellarRushStore((s) => s.error);
  const clearError = useStellarRushStore((s) => s.clearError);

  const startRound = useStellarRushStore((s) => s.startRound);
  const continueJourney = useStellarRushStore((s) => s.continueJourney);
  const cashOut = useStellarRushStore((s) => s.cashOut);

  const maxPlanets = DIFFICULTY_CONFIGS[difficulty].maxPlanets;
  const isAtDestination = currentStep > maxPlanets;
  const isPlaying =
    (status === 'launching' || status === 'orbiting' || status === 'travelling') &&
    !isAtDestination;
  const isLocked = isPlaying;

  const currentPayout = Math.round(bet * currentMultiplier * 100) / 100;
  const difficulties: StellarRushDifficulty[] = ['easy', 'medium', 'hard', 'extreme'];

  return (
    <div className="flex w-full flex-col gap-3.5 select-none text-white">
      {/* 1. Bet Amount Field with 1/2, 2x and quick chips, capped at the wallet balance */}
      <StellarRushBetField
        value={bet}
        onChange={(v) => {
          clearError();
          setBet(v);
        }}
        // signed-out players can't bet yet, so don't pin their bet to an empty wallet
        max={isAuthed ? balance : Infinity}
        disabled={isLocked}
      />

      {/* 2. Risk / Route Tier Selector */}
      <div className="flex flex-col gap-1">
        <GameSegmented
          label="Space Route"
          labelAside={
            <span
              className="font-mono text-xs font-bold"
              style={{ color: DIFFICULTY_CONFIGS[difficulty].color }}
            >
              {DIFFICULTY_CONFIGS[difficulty].tag}
            </span>
          }
          aria-label="Route"
          size="sm"
          options={difficulties.map((d) => {
            const config = DIFFICULTY_CONFIGS[d];
            return {
              value: d,
              label: <span>{config.name}</span>,
            };
          })}
          value={difficulty}
          onChange={(v) => setDifficulty(v as StellarRushDifficulty)}
          disabled={isLocked}
        />
        <p className="text-[11px] text-white/40">
          {DIFFICULTY_CONFIGS[difficulty].description}
        </p>
      </div>

      {/*
        3. Error + Primary Action Buttons. On mobile the stage sits above the controls, so this
        group moves first (right under the stage, like every game's PlayButton): play and result
        stay on one screen. The PlayButton's own mobileFirst can't do it from inside this wrapper.
      */}
      <div className="order-first flex flex-col gap-2 frame-wide:order-0 frame-wide:pt-1">
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        {isPlaying ? (
          <>
            {/* Continue Journey Button */}
            <GameButton
              type="button"
              variant="action"
              size="bet"
              onClick={() => void continueJourney()}
              disabled={isTravelling || status !== 'orbiting'}
              className="w-full"
            >
              {currentStep >= maxPlanets
                ? '🏆 Complete Voyage · Dock at Base'
                : `🚀 Continue · Next ${formatMultiplier(nextMultiplier)}`}
            </GameButton>

            {/* Cash Out Button */}
            <PlayButton
              variant="cashout"
              isAuthed={isAuthed}
              canPlay={!isTravelling && currentStep > 0}
              busy={isTravelling}
              onPlay={() => void cashOut()}
              mobileFirst={false}
              label={
                <span className="flex w-full items-center justify-between gap-2">
                  <span>Cash Out</span>
                  <span className="tabular-nums">
                    ${formatMoney(currentPayout)} · {formatMultiplier(currentMultiplier)}
                  </span>
                </span>
              }
            />
          </>
        ) : (
          <PlayButton
            isAuthed={isAuthed}
            canPlay={bet > 0 && bet <= balance}
            busy={isTravelling && !isAtDestination}
            busyLabel="Launching..."
            onPlay={() => void startRound()}
            // the group above already moves first on mobile
            mobileFirst={false}
            label={
              status === 'cashed_out' || isAtDestination
                ? `🚀 Start Again · $${formatMoney(bet)}`
                : status === 'crashed'
                  ? `🚀 Try Again · $${formatMoney(bet)}`
                  : `Place Bet · $${formatMoney(bet)}`
            }
          />
        )}
      </div>

      {/* 4. Quick Help Footer Note */}
      <span className="text-center text-[12px] text-white/30">
        Navigate planets · Evade meteorites · Cash out anytime
      </span>
    </div>
  );
}
