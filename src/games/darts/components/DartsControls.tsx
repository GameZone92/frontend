import {
  BetAmountField,
  FormNote,
  GameDropdown,
  PlayButton,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
  type GameDropdownOption,
} from '../../core';
import { useDartsStore } from '../store/dartsStore';
import type { DartsRisk } from '../types';
import { maxMultiplier } from '../utils/darts';

const DIFFICULTY_OPTIONS: GameDropdownOption<DartsRisk>[] = (
  [
    ['low', 'Easy'],
    ['medium', 'Medium'],
    ['high', 'High'],
    ['expert', 'Expert'],
  ] as const
).map(([value, label]) => ({ value, label, hint: `Max ${formatMultiplier(maxMultiplier(value))}` }));

export function DartsControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useDartsStore((s) => s.status);
  const error = useDartsStore((s) => s.error);
  const betInput = useDartsStore((s) => s.betInput);
  const setBetInput = useDartsStore((s) => s.setBetInput);
  const risk = useDartsStore((s) => s.risk);
  const setRisk = useDartsStore((s) => s.setRisk);
  const throwDart = useDartsStore((s) => s.throwDart);

  const isThrowing = status === 'throwing';
  const canThrow = !isThrowing && betInput > 0 && betInput <= balance;

  return (
    <>
      <BetAmountField value={betInput} onChange={setBetInput} balance={balance} disabled={isThrowing} />

      <GameDropdown
        label="Difficulty"
        options={DIFFICULTY_OPTIONS}
        value={risk}
        onChange={setRisk}
        disabled={isThrowing}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canThrow}
        busy={isThrowing}
        onPlay={throwDart}
        label="Bet"
        // busyLabel="Throwing…"
      />

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
