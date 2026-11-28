import type { ReactNode } from 'react';

import { GameParagraph } from '../ui/GameParagraph';

export interface FormNoteProps {
  /** Shows "Insufficient balance" (takes precedence over `error`). */
  insufficient?: boolean;
  error?: ReactNode;
  className?: string;
}

/** Inline warning under the play button. Renders nothing when there is none. */
export function FormNote({ insufficient, error, className }: FormNoteProps) {
  const message = insufficient ? 'Insufficient balance' : error;
  if (!message) return null;
  return (
    <GameParagraph variant="error" role="alert" className={className}>
      {message}
    </GameParagraph>
  );
}
