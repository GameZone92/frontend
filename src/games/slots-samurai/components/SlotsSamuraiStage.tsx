import { useEffect } from 'react';
import { StageStatus, cn, formatMoney } from '../../core';
import { useCountUp } from '../hooks/useCountUp';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { Backdrop, type BackdropMode } from './Backdrop';
import { FeatureOverlays } from './FeatureOverlays';
import { Reels } from './Reels';
import { SymbolDefs, SymbolSprite } from './SymbolArt';
import { prepareSymbolRasters } from './symbolRaster';
import { TokenIcon } from './TokenIcon';
import { SpinResultPopup } from './WinPopup';

/** "Total Payout" pill on top of the reel frame: everything won since the last paid spin, features included. */
function PayoutPill() {
  const total = useSlotsSamuraiStore((s) => s.game.sequenceWin);
  const key = useSlotsSamuraiStore((s) => (s.game.sequenceWin > 0 ? `${s.game.current?.id ?? ''}-${s.game.sequenceWin}` : null));
  const counted = useCountUp(total, key, 700);
  return (
    <div className={cn('ss-payout', total > 0 && 'has-win')} aria-live="polite">
      Total Payout <strong>${formatMoney(counted)}</strong>
      <TokenIcon />
    </div>
  );
}

/** Status pill: what the machine is doing. */
export function SlotsSamuraiStatus() {
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const fs = useSlotsSamuraiStore((s) => s.game.freeSpins);
  const round = useSlotsSamuraiStore((s) => s.game.current);

  if (fs && (state === 'FREE_SPINS' || state === 'SPINNING' || state === 'STOPPING' || state === 'WIN_PRESENTATION')) {
    return (
      <StageStatus tone="info" live>
        Free spins {fs.remaining} left
      </StageStatus>
    );
  }
  switch (state) {
    case 'SPINNING':
    case 'STOPPING':
      return (
        <StageStatus tone="info" live>
          Spinning
        </StageStatus>
      );
    case 'WIN_PRESENTATION':
      return <StageStatus tone={round && round.win >= round.bet * 10 ? 'gold' : 'win'}>Win</StageStatus>;
    case 'FREE_SPINS_INTRO':
      return <StageStatus tone="gold">Free spins won</StageStatus>;
    case 'BONUS_RESULT':
      return <StageStatus tone="gold">Free spins complete</StageStatus>;
    default:
      return <StageStatus tone="neutral">Ready to Play</StageStatus>;
  }
}

/** The machine: scene, logo, HUD, reels and win bar, with the feature overlays on top. */
export function SlotsSamuraiStage() {
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const mode = useSlotsSamuraiStore((s) => s.game.mode);
  const slamStop = useSlotsSamuraiStore((s) => s.slamStop);
  const skip = useSlotsSamuraiStore((s) => s.skipPresentation);

  // The spinning reels draw pre-rendered symbol pictures; render them once the sprite is on the page.
  useEffect(() => {
    void prepareSymbolRasters();
  }, []);

  const scene: BackdropMode = mode === 'free' ? 'free' : 'base';

  const onCabinet = () => {
    if (state === 'SPINNING' || state === 'STOPPING') slamStop();
    else if (state === 'WIN_PRESENTATION') skip();
  };

  return (
    <div className={cn('ss-stage', `is-${scene}`)}>
      <SymbolDefs />
      <SymbolSprite />
      <Backdrop mode={scene} />
      <div className="ss-machine">
        <div className="ss-cabinet" onClick={onCabinet}>
          <PayoutPill />
          <Reels />
          <SpinResultPopup />
        </div>
      </div>
      <FeatureOverlays />
    </div>
  );
}
