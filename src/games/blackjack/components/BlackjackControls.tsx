import {
  BetAmountField,
  FormNote,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useBlackjackStore } from '../store/blackjackStore';

export function BlackjackControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useBlackjackStore((s) => s.status);
  const betInput = useBlackjackStore((s) => s.betInput);
  const setBetInput = useBlackjackStore((s) => s.setBetInput);
  const deal = useBlackjackStore((s) => s.deal);

  const inRound = status !== 'idle';
  const canDeal = !inRound && betInput > 0 && betInput <= balance;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={inRound}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canDeal}
        busy={inRound}
        onPlay={deal}
        label={`Deal · $${formatMoney(betInput)}`}
        busyLabel={status === 'player-turn' ? 'Your move' : 'Dealer playing…'}
      />

      <FormNote insufficient={isAuthed && betInput > balance} />
    </>
  );
}
