import {
  BetAmountField,
  FormNote,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useVideopokerStore } from '../store/videopokerStore';
import { HAND_SIZE } from '../utils/videopoker';

export function VideopokerControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useVideopokerStore((s) => s.status);
  const betInput = useVideopokerStore((s) => s.betInput);
  const setBetInput = useVideopokerStore((s) => s.setBetInput);
  const holds = useVideopokerStore((s) => s.holds);
  const deal = useVideopokerStore((s) => s.deal);
  const draw = useVideopokerStore((s) => s.draw);
  const isRequesting = useVideopokerStore((s) => s.isRequesting);
  const error = useVideopokerStore((s) => s.error);

  const isChoosing = status === 'choosing';
  const isIdle = status === 'idle';
  const canDeal = isIdle && betInput > 0 && betInput <= balance;
  const heldCount = holds.filter(Boolean).length;

  return (
    <>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isChoosing || isRequesting}
      />

      {isChoosing ? (
        <PlayButton
          isAuthed={isAuthed}
          canPlay
          busy={isRequesting}
          onPlay={draw}
          label={
            heldCount === 0
              ? 'Draw · Replace all'
              : `Draw · Keep ${heldCount} · redraw ${HAND_SIZE - heldCount}`
          }
        />
      ) : (
        <PlayButton
          isAuthed={isAuthed}
          canPlay={canDeal}
          busy={isRequesting}
          onPlay={deal}
          label={`Deal · $${formatMoney(betInput)}`}
        />
      )}

      <FormNote insufficient={isAuthed && betInput > balance} error={error} />
    </>
  );
}
