import {
  BetAmountField,
  FormNote,
  GameParagraph,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useScratchStore } from '../store/scratchStore';

export function ScratchControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useScratchStore((s) => s.status);
  const betInput = useScratchStore((s) => s.betInput);
  const setBetInput = useScratchStore((s) => s.setBetInput);
  const buyCard = useScratchStore((s) => s.buyCard);
  const isRequesting = useScratchStore((s) => s.isRequesting);
  const error = useScratchStore((s) => s.error);

  const isScratching = status === 'scratching' || isRequesting;
  const insufficient = isAuthed && betInput > balance;

  return (
    <>
      <BetAmountField
        label="Card price"
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isScratching}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={!insufficient}
        busy={isScratching}
        onPlay={buyCard}
        label={`Buy card · $${formatMoney(betInput)}`}
        busyLabel={isRequesting ? 'Buying card…' : 'Card in play…'}
      />

      <FormNote insufficient={insufficient} error={error} />

      <GameParagraph variant="caption" className="text-center">
        Match <span className="font-bold text-(--g-fg)">3 or more</span> of the same symbol on
        the card to win that symbol's multiplier.
      </GameParagraph>
    </>
  );
}
