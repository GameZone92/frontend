import {
  BetAmountField,
  GameButton,
  PlayButton,
  GameInput,
  useGameAuthed,
  useGameBalance,
  formatMoney,
} from '../../core';
import { useBaccaratStore } from '../store/baccaratStore';

const QUICK_CHIPS = [1, 5, 25, 100];

export function BaccaratControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useBaccaratStore((s) => s.status);
  const chipValue = useBaccaratStore((s) => s.chipValue);
  const setChipValue = useBaccaratStore((s) => s.setChipValue);
  const totalStake = useBaccaratStore((s) => s.totalStake);
  const clearBets = useBaccaratStore((s) => s.clearBets);
  const deal = useBaccaratStore((s) => s.deal);
  const isRequesting = useBaccaratStore((s) => s.isRequesting);

  const isDealing = status === 'dealing' || isRequesting;
  const hasBets = totalStake > 0;
  const canDeal = !isDealing && hasBets;

  return (
    <>
      <BetAmountField
        label="Chip value"
        value={chipValue}
        onChange={setChipValue}
        balance={balance}
        disabled={isDealing}
        quickAmounts={QUICK_CHIPS}
      />

      <GameInput
        variant="readonly"
        label="Total stake"
        readOnly
        tabIndex={-1}
        value={formatMoney(totalStake)}
        prefix={<span className="font-bold text-(--g-success)">$</span>}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={canDeal}
        busy={isDealing}
        onPlay={deal}
        label={hasBets ? `Deal · $${formatMoney(totalStake)}` : 'Place a bet to deal'}
        busyLabel="Dealing…"
      />

      <GameButton
        variant="outline"
        size="md"
        className="w-full"
        disabled={isDealing || !hasBets}
        onClick={clearBets}
      >
        Clear bets
      </GameButton>
    </>
  );
}
