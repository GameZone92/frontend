import type { ReactNode } from 'react';

import { GameTag, type GameTagTone } from '../ui/GameTag';

export interface StageStatusProps {
  tone?: GameTagTone;
  /** Pulsing dot before the label (running rounds). */
  live?: boolean;
  children: ReactNode;
  className?: string;
}

/** Status pill on the stage: READY / ROLLING / WIN / BUST … */
export function StageStatus({ tone = 'neutral', live, children, className }: StageStatusProps) {
  return (
    <GameTag variant="status" tone={tone} className={className}>
      {live ? (
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      ) : null}
      {children}
    </GameTag>
  );
}
