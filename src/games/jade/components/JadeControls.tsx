import {
  BetAmountField,
  FormNote,
  FrameControls,
  GameParagraph,
  GameSlider,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useJadeStore } from '../store/jadeStore';

const MIN_BATCH = 1;
const MAX_BATCH = 100;

/** The controls column. */
export function JadeControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();

  const betInput = useJadeStore((s) => s.betInput);
  const setBetInput = useJadeStore((s) => s.setBetInput);
  const batchCount = useJadeStore((s) => s.batchCount);
  const setBatchCount = useJadeStore((s) => s.setBatchCount);
  const status = useJadeStore((s) => s.status);
  const isRequesting = useJadeStore((s) => s.isRequesting);
  const cutStone = useJadeStore((s) => s.cutStone);
  const error = useJadeStore((s) => s.error);

  // Busy while a request is in flight, or while stone is being fed, cut, or revealed
  const isBusy = isRequesting || status !== 'idle';
  const totalCost = betInput * batchCount;
  // A zero bet cuts for free, signed in or not (the store skips the wallet).
  const canBet = isAuthed || betInput === 0;
  const insufficient =
    isAuthed && betInput > 0 && totalCost > balance;

  const stones = batchCount > 1 ? `${batchCount} Stones` : 'Stone';

  return (
    <FrameControls>
      <BetAmountField
        value={betInput}
        onChange={setBetInput}
        balance={balance}
        disabled={isBusy}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
          <span>Batch Cut</span>
          <span className="text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums text-(--g-fg)">
            {batchCount}
          </span>
        </div>
        <GameSlider
          min={MIN_BATCH}
          max={MAX_BATCH}
          step={1}
          value={batchCount}
          onChange={(e) => setBatchCount(Number(e.target.value))}
          disabled={isBusy}
          aria-label="Batch Cut"
        />
        <div className="flex justify-between text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold tabular-nums text-(--g-muted)">
          <span>{MIN_BATCH}</span>
          <span>{MAX_BATCH}</span>
        </div>
      </div>

      <PlayButton
        isAuthed={canBet}
        canPlay={!insufficient && !isBusy}
        busy={isBusy}
        onPlay={cutStone}
        label={`Cut ${stones} · $${formatMoney(totalCost)}`}
        busyLabel="Cutting…"
      />

      <FormNote insufficient={insufficient} error={error} />

      <GameParagraph variant="caption" className="text-center">
        Bet $0 to cut for free.
      </GameParagraph>
    </FrameControls>
  );
}
