import {
  BetAmountField,
  FormNote,
  GameSegmented,
  PlayButton,
  ProfitOnWinField,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useRussianRouletteStore } from '../store/russianRouletteStore';
import {
  MAX_BULLETS,
  MIN_BULLETS,
  bulletsLabel,
  offeredMultiplier,
  riskLabel,
} from '../utils/russianRoulette';

const BULLET_OPTIONS = Array.from({ length: MAX_BULLETS - MIN_BULLETS + 1 }, (_, i) => {
  const n = MIN_BULLETS + i;
  return { value: n, label: String(n), title: `${bulletsLabel(n)} · risk ${riskLabel(n, 0)} on the first shot` };
});

export function RussianRouletteControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useRussianRouletteStore((s) => s.status);
  const error = useRussianRouletteStore((s) => s.error);
  const betInput = useRussianRouletteStore((s) => s.betInput);
  const setBetInput = useRussianRouletteStore((s) => s.setBetInput);
  const bullets = useRussianRouletteStore((s) => s.bullets);
  const setBullets = useRussianRouletteStore((s) => s.setBullets);
  const shots = useRussianRouletteStore((s) => s.shots);
  const bet = useRussianRouletteStore((s) => s.bet);
  const fire = useRussianRouletteStore((s) => s.fire);
  const isSubmitting = useRussianRouletteStore((s) => s.isSubmitting);
  const isHydrating = useRussianRouletteStore((s) => s.isHydrating);

  const idle = status === 'idle';
  const stake = idle ? betInput : bet;
  // Between rounds the next one starts from a fresh cylinder, whatever the last one did.
  const taken = idle ? [] : shots;
  const multiplier = offeredMultiplier(bullets, taken);
  const busy = status === 'spinning' || status === 'firing' || isSubmitting || isHydrating;
  const canPlay = status === 'ready' || (idle && betInput > 0 && betInput <= balance);

  return (
    <>
      <BetAmountField value={betInput} onChange={setBetInput} balance={balance} disabled={!idle} />

      <GameSegmented
        aria-label="Bullets"
        label="Bullets"
        labelAside={`Risk ${riskLabel(bullets, taken.length)}`}
        options={BULLET_OPTIONS}
        value={bullets}
        onChange={setBullets}
        disabled={!idle}
      />

      <ProfitOnWinField profit={stake * multiplier - stake} labelAside={formatMultiplier(multiplier)} />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canPlay}
        busy={busy}
        onPlay={fire}
        label={`Fire · Risk ${riskLabel(bullets, taken.length)}`}
        busyLabel={
          status === 'firing' ? 'Firing…' : status === 'spinning' ? 'Spinning…' : isHydrating ? 'Loading…' : 'Placing…'
        }
      />

      <FormNote insufficient={isAuthed && idle && betInput > balance} error={error} />
    </>
  );
}
