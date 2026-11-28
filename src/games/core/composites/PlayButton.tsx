import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

import { cn } from '../lib/cn';
import { gameButtonVariants } from '../ui/GameButton';
import { AuthPromptHost } from './AuthPromptHost';

export interface PlayButtonProps {
  /** Player may bet (signed in or demo). Signed-out players get the sign-in prompt. */
  isAuthed: boolean;
  /** All bet preconditions are met (amount > 0, ≤ balance …). */
  canPlay: boolean;
  /** A round / request is in progress. */
  busy?: boolean;
  onPlay: () => void;
  label: ReactNode;
  busyLabel?: ReactNode;
  signInLabel?: ReactNode;
  /** `bet` (violet) or `cashout` (gold). */
  variant?: 'bet' | 'cashout';
  /** Keep the button first on mobile, like Shuffle (default true). */
  mobileFirst?: boolean;
  className?: string;
}

/**
 * The big action button of the controls column. Handles the sign-in prompt,
 * busy and disabled states the same way for every game.
 */
export function PlayButton({
  isAuthed,
  canPlay,
  busy = false,
  onPlay,
  label,
  busyLabel,
  signInLabel = 'Sign in to play',
  variant = 'bet',
  mobileFirst = true,
  className,
}: PlayButtonProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const disabled = isAuthed ? !canPlay || busy : busy;

  return (
    <>
      <motion.button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!isAuthed) {
            setAuthOpen(true);
            return;
          }
          onPlay();
        }}
        whileTap={!disabled ? { scale: 0.98 } : undefined}
        className={cn(
          gameButtonVariants({ variant, size: 'bet' }),
          mobileFirst && 'order-first frame-wide:order-none',
          'border-0 border-none',
          className,
        )}
      >
        {!isAuthed ? signInLabel : busy && busyLabel ? busyLabel : label}
      </motion.button>
      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
