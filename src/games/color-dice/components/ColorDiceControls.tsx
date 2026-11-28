import {
  BetAmountField,
  FormNote,
  FrameControls,
  GameParagraph,
  InfoIcon,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useColorDiceStore } from '../store/colorDiceStore';

const QUICK_AMOUNTS = [10, 100, 1000, 10000];

/** The controls column: what a click on a color adds, and the Bet button. */
export function ColorDiceControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const amount = useColorDiceStore((s) => s.amount);
  const setAmount = useColorDiceStore((s) => s.setAmount);
  const totalStake = useColorDiceStore((s) => s.totalStake);
  const status = useColorDiceStore((s) => s.status);
  const bet = useColorDiceStore((s) => s.bet);
  const error = useColorDiceStore((s) => s.error);
  const isRequesting = useColorDiceStore((s) => s.isRequesting);

  const busy = status !== 'idle' || isRequesting;
  const insufficient = isAuthed && totalStake > balance;
  const canPlay = totalStake > 0 && !insufficient;

  return (
    <FrameControls>
      <BetAmountField
        label={
          <span className="flex items-center gap-1.5">
            Amount
            <span title="Added to a color each time you click it" className="text-(--g-accent) [&_svg]:size-3.5">
              <InfoIcon />
            </span>
          </span>
        }
        value={amount}
        onChange={setAmount}
        balance={balance}
        quickAmounts={QUICK_AMOUNTS}
        disabled={busy}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canPlay}
        busy={busy}
        onPlay={bet}
        label={totalStake > 0 ? `Bet · $${formatMoney(totalStake)}` : 'Put chips on a color'}
        busyLabel="Rolling…"
      />

      <FormNote insufficient={insufficient} error={error} />

      <GameParagraph variant="caption" className="text-center">
        <span className="pointer-coarse:hidden">Click a color to add the amount, click its chip to take it off, right-click to clear it.</span>
        <span className="hidden pointer-coarse:inline">Tap a color to add the amount, tap its chip to take it off, tap reset to clear the board.</span>
      </GameParagraph>
    </FrameControls>
  );
}
