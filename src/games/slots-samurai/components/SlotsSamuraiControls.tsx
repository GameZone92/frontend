import { BetAmountField, FormNote, PlayButton, formatMoney, useGameAuthed, useGameBalance } from '../../core';
import { slotEngine } from '../engine';
import { betInRange, isSettled, useSlotsSamuraiStore } from '../store/slotsSamuraiStore';

const CONFIG = slotEngine.config;
const RANGE_NOTE = `Bet must be between $${formatMoney(CONFIG.bet.min)} and $${formatMoney(CONFIG.bet.max)}`;

/** The main button: Spin, Stop (slams the reels), or the feature in play. */
function SpinButton() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const bet = useSlotsSamuraiStore((s) => s.bet);
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const mode = useSlotsSamuraiStore((s) => s.game.mode);
  const fs = useSlotsSamuraiStore((s) => s.game.freeSpins);
  const slam = useSlotsSamuraiStore((s) => s.slam);
  const spin = useSlotsSamuraiStore((s) => s.spin);

  const running = state === 'SPINNING' || state === 'STOPPING';
  let label: string;
  let busy = false;
  let canPlay = true;
  if (mode === 'free') {
    label = fs ? `Free spin ${fs.played} / ${fs.awarded}` : 'Free Spins';
    busy = true;
  } else if (running) {
    label = slam ? 'Stopping…' : 'Stop';
    busy = !!slam;
  } else if (state === 'IDLE' || state === 'WIN_PRESENTATION') {
    label = `Spin · $${formatMoney(bet)}`;
    canPlay = betInRange(bet) && bet <= balance;
  } else {
    label = 'Bonus in play';
    busy = true;
  }
  return <PlayButton isAuthed={isAuthed} canPlay={canPlay} busy={busy} onPlay={spin} label={label} busyLabel={label} className="ss-spin-button" />;
}

/** Controls column, built from the platform's own pieces like every other game: bet and Spin. */
export function SlotsSamuraiControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const bet = useSlotsSamuraiStore((s) => s.bet);
  const setBet = useSlotsSamuraiStore((s) => s.setBet);
  const locked = useSlotsSamuraiStore((s) => !isSettled(s));
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const error = useSlotsSamuraiStore((s) => s.error);
  const idle = state === 'IDLE';

  return (
    <>
      <BetAmountField value={bet} onChange={setBet} balance={balance} disabled={locked} />
      <SpinButton />
      <FormNote insufficient={isAuthed && idle && bet > balance} error={error ?? (idle && bet > 0 && !betInRange(bet) ? RANGE_NOTE : null)} />
    </>
  );
}
