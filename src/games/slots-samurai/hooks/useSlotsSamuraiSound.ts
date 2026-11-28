import { useEffect } from 'react';
import { getPlatform } from '../../core/platform';
import { SoundManager } from '../audio/soundManager';
import { slotEngine } from '../engine';
import { useSlotsSamuraiStore, type SlotsSamuraiState } from '../store/slotsSamuraiStore';

/** One manager for the tab, gated by the platform's sound toggle. */
export const soundManager = new SoundManager(() => {
  try {
    return getPlatform().sound.isEnabled();
  } catch {
    return false;
  }
});

/** Maps one store change to the sounds it should make. Each cue keys off a single change, so re-renders never repeat one. */
function cues(next: SlotsSamuraiState, prev: SlotsSamuraiState) {
  const sm = soundManager;
  if (next.spinNo !== prev.spinNo) sm.play('spin');

  if (next.stoppedReels > prev.stoppedReels && next.timeline && next.game.current) {
    const { grid } = next.game.current.outcome;
    for (let reel = prev.stoppedReels; reel < next.stoppedReels; reel++) {
      sm.play('reelStop', { index: reel });
      const column = grid[reel] ?? [];
      if (slotEngine.config.scatter.reels.includes(reel) && column.includes('SCATTER')) sm.play('scatter');
      if (next.timeline.anticipation[reel + 1]) sm.play('anticipation');
    }
  }

  if (next.presentation && next.presentation !== prev.presentation) {
    const lines = next.game.current?.outcome.lineWins.length ?? 1;
    sm.play(next.presentation.tier === 'small' ? 'win' : 'bigWin', { intensity: lines });
  }
  if (next.retrigger && next.retrigger !== prev.retrigger) sm.play('retrigger');

  const state = next.game.state;
  if (state !== prev.game.state) {
    if (state === 'FREE_SPINS_INTRO') sm.play('freeSpinsIntro');
    if (state === 'BONUS_RESULT') sm.play('bonusResult');
  }
}

/** Plays the game's sounds while it is on screen; stops them with the sound toggle and on leaving. */
export function useSlotsSamuraiSound(): void {
  useEffect(() => {
    // Browsers only start audio from a gesture.
    const unlock = () => soundManager.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    const unsubStore = useSlotsSamuraiStore.subscribe(cues);
    const unsubSound = getPlatform().sound.subscribe(() => {
      if (!getPlatform().sound.isEnabled()) soundManager.stopAll();
    });
    return () => {
      unsubStore();
      unsubSound();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      soundManager.stopAll();
    };
  }, []);
}
