import { cn } from '../../core';
import type { ParityBetType } from '../types';

export function getParityBetLabel(betType: ParityBetType): string {
  if (betType === 'green') return 'Green';
  if (betType === 'violet') return 'Violet';
  if (betType === 'red') return 'Red';
  return `Number ${betType}`;
}

export interface ParityBetBadgeProps {
  betType: ParityBetType;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function ParityBetBadge({
  betType,
  size = 'md',
  showLabel = false,
  className,
}: ParityBetBadgeProps) {
  const sizeClasses = {
    sm: 'size-5 text-[10px]',
    md: 'size-6 text-xs',
    lg: 'size-7 text-sm',
  }[size];

  let bg = 'bg-emerald-500 text-slate-950';
  let letter: string | number = 'G';

  if (betType === 'green') {
    bg = 'bg-emerald-500 text-slate-950';
    letter = 'G';
  } else if (betType === 'violet') {
    bg = 'bg-purple-500 text-white';
    letter = 'V';
  } else if (betType === 'red') {
    bg = 'bg-rose-500 text-white';
    letter = 'R';
  } else {
    const num = Number(betType);
    const isZero = num === 0;
    const isFive = num === 5;
    const isRed = [2, 4, 6, 8].includes(num);

    if (isZero) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#ef4444_50%)] text-white';
    else if (isFive) bg = 'bg-[linear-gradient(135deg,#8b5cf6_50%,#10b981_50%)] text-white';
    else if (isRed) bg = 'bg-rose-500 text-white';
    else bg = 'bg-emerald-500 text-slate-950';
    letter = num;
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full font-black shadow-sm ring-1 ring-white/20 select-none',
          sizeClasses,
          bg,
        )}
      >
        {letter}
      </span>
      {showLabel && (
        <span className="font-semibold text-white">
          {getParityBetLabel(betType)}
        </span>
      )}
    </span>
  );
}

