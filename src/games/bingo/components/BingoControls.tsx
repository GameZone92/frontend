import { useState } from 'react';
import {
  BetAmountField,
  FormNote,
  GameButton,
  GameSegmented,
  GameToggle,
  PlayButton,
  formatMoney,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { useBingoStore } from '../store/bingoStore';
import type { BingoCardCount } from '../types';
import { BingoDice } from './BingoDice';

const CARD_OPTIONS: { value: BingoCardCount; label: string; title: string }[] = [
  { value: 1, label: '1', title: 'Play 1 card' },
  { value: 10, label: '10', title: 'Play 10 cards' },
  { value: 25, label: '25', title: 'Play 25 cards' },
  { value: 50, label: '50', title: 'Play 50 cards' },
];

export function BingoControls() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useBingoStore((s) => s.status);
  const betPerCard = useBingoStore((s) => s.betPerCard);
  const setBetPerCard = useBingoStore((s) => s.setBetPerCard);
  const cardCount = useBingoStore((s) => s.cardCount);
  const setCardCount = useBingoStore((s) => s.setCardCount);
  const shuffleCards = useBingoStore((s) => s.shuffleCards);
  const startDraw = useBingoStore((s) => s.startDraw);
  const error = useBingoStore((s) => s.error);
  const turbo = useBingoStore((s) => s.turbo);
  const toggleTurbo = useBingoStore((s) => s.toggleTurbo);

  const [rolls, setRolls] = useState(0);

  const isDrawing = status === 'drawing';
  const totalBet = Math.round(betPerCard * cardCount * 100) / 100;
  const insufficient = isAuthed && totalBet > balance;

  return (
    <>
      <BetAmountField
        label="Bet per card"
        value={betPerCard}
        onChange={setBetPerCard}
        balance={balance}
        disabled={isDrawing}
      />

      <GameSegmented
        label="Cards"
        labelAside={`Total $${formatMoney(totalBet)}`}
        aria-label="Number of cards"
        options={CARD_OPTIONS}
        value={cardCount}
        onChange={setCardCount}
        disabled={isDrawing}
      />

      <GameToggle
        labelFirst
        label={
          <span className="text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-semibold text-(--g-muted)">
            ⚡ Turbo draw
          </span>
        }
        title="Draw all 20 balls at once"
        checked={turbo}
        onCheckedChange={toggleTurbo}
      />

      <PlayButton
        isAuthed={isAuthed}
        canPlay={!insufficient && totalBet > 0}
        busy={isDrawing}
        onPlay={startDraw}
        label={`Bet · $${formatMoney(totalBet)}`}
        busyLabel="Drawing…"
      />
      <GameButton
        variant="secondary"
        size="md"
        disabled={isDrawing}
        onClick={() => {
          setRolls((n) => n + 1);
          shuffleCards();
        }}
        title="Deal new numbers on every card"
      >
        <BingoDice rollKey={rolls} />
        Random
      </GameButton>

      <FormNote insufficient={insufficient} error={error} />
    </>
  );
}
