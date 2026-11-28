import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  PlayButton,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { reachableOf, useBubbleShooterStore } from '../store/bubbleShooterStore';
import type { BubbleDifficulty } from '../types';
import { DIFFICULTIES } from '../utils/bubbleShooter';

const DIFFICULTY_OPTIONS = (Object.keys(DIFFICULTIES) as BubbleDifficulty[]).map((value) => ({
  value,
  label: DIFFICULTIES[value].label,
}));

/** Bet, difficulty, Change map and Random Bet; or click a glowing bubble. Every chop is played by hand. */
export function BubbleShooterControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const phase = useBubbleShooterStore((s) => s.phase);
  const betInput = useBubbleShooterStore((s) => s.betInput);
  const setBetInput = useBubbleShooterStore((s) => s.setBetInput);
  const difficulty = useBubbleShooterStore((s) => s.difficulty);
  const setDifficulty = useBubbleShooterStore((s) => s.setDifficulty);
  const error = useBubbleShooterStore((s) => s.error);
  const changeMap = useBubbleShooterStore((s) => s.changeMap);
  const randomBet = useBubbleShooterStore((s) => s.randomBet);
  const canReach = useBubbleShooterStore((s) => reachableOf(s).length > 0);
  const busy = phase !== 'idle';

  return (
    <>
      <BetAmountField value={betInput} onChange={setBetInput} balance={balance} disabled={busy} />
      <GameSegmented
        label="Difficulty"
        aria-label="Difficulty"
        options={DIFFICULTY_OPTIONS}
        value={difficulty}
        onChange={setDifficulty}
        disabled={busy}
      />
      <GameButton variant="secondary" size="lg" className="w-full" disabled={busy} onClick={changeMap}>
        Change map
      </GameButton>
      <PlayButton
        isAuthed={isAuthed}
        canPlay={canReach && betInput > 0 && betInput <= balance}
        busy={busy}
        onPlay={randomBet}
        label="Random Bet"
        busyLabel={phase === 'entering' ? 'New map…' : 'Chopping…'}
      />
      <p className="text-center text-(length:--g-text-xs) text-(--g-muted)">Or click a glowing bubble to chop it.</p>
      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
