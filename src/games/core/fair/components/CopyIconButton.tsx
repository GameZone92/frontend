import { useEffect, useRef, useState } from 'react';

import { cn } from '../../lib/cn';
import { GameButton } from '../../ui/GameButton';
import { CheckIcon, CopyIcon } from '../../ui/icons';

interface CopyIconButtonProps {
  value: string;
  label?: string;
  className?: string;
}

/** Icon button that copies `value` to the clipboard and confirms briefly. */
export function CopyIconButton({ value, label = 'Copy to clipboard', className }: CopyIconButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <GameButton
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      disabled={!value}
      onClick={() => void copy()}
      className={cn('text-(--g-muted)', className)}
    >
      {copied ? <CheckIcon className="text-(--g-success)" /> : <CopyIcon />}
    </GameButton>
  );
}
