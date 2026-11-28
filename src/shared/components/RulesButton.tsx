import { useState } from 'react';
import { GameRulesModal } from './GameRulesModal';
import { Button } from './ui/Button';

interface RulesButtonProps {
  gameId: string;
}

export function RulesButton({ gameId }: RulesButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label="Game rules"
        title="How to play"
        className="hover:-translate-y-0.5"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      </Button>
      <GameRulesModal
        gameId={gameId}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
