import { useContext, useState, type ReactNode } from 'react';

import { RulesDialog } from '../composites/RulesDialog';
import { getPlatform, useSoundEnabled } from '../platform';
import { GameAsset, GameIdContext } from '../skin';
import type { GameRules } from '../types';
import { GameButton } from '../ui/GameButton';
import { GameHeading } from '../ui/GameHeading';
import { InfoIcon, SoundOffIcon, SoundOnIcon } from '../ui/icons';

export interface FrameFooterProps {
  /** Game name shown on the right. */
  title: ReactNode;
  /** Rules for the "How to play" dialog. */
  rules?: GameRules;
  /** Show the sound toggle (hide for games without sound). */
  sound?: boolean;
  /** Extra footer actions, placed after the built-in ones. */
  actions?: ReactNode;
}

/** Footer bar of the frame: Rules · Sound · extra actions … game name. */
export function FrameFooter({ title, rules, sound = true, actions }: FrameFooterProps) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const soundOn = useSoundEnabled();
  const gameId = useContext(GameIdContext);

  return (
    <div className="g-tex-surface flex h-11 items-center justify-between gap-3 border-t border-(--g-border) bg-(--g-surface) px-2 frame-sm:h-12 frame-sm:px-3">
      <div className="flex items-center gap-1 [&_svg]:size-[18px]">
        {rules ? (
          <GameButton
            variant="footer-icon"
            size="icon"
            onClick={() => setRulesOpen(true)}
            aria-label="Game rules"
            title="How to play"
          >
            <InfoIcon />
          </GameButton>
        ) : null}
        {sound ? (
          <GameButton
            variant="footer-icon"
            size="icon"
            aria-pressed={soundOn}
            onClick={() => getPlatform().sound.toggle()}
            aria-label={soundOn ? 'Mute sounds' : 'Unmute sounds'}
            title={soundOn ? 'Mute sounds' : 'Unmute sounds'}
          >
            {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </GameButton>
        ) : null}
        {actions}
      </div>
      {/* Asset slots: `game-logo-<id>` (this game), then `game-logo` (all games); else the title text. */}
      <GameAsset
        slot={`game-logo-${gameId}`}
        className="h-6 w-auto frame-sm:h-7"
        fallback={
          <GameAsset
            slot="game-logo"
            className="h-6 w-auto frame-sm:h-7"
            fallback={
              <GameHeading as="span" variant="frame-title" className="truncate text-(--g-fg)/90 frame-max-sm:text-(length:--g-text-lg)">
                {title}
              </GameHeading>
            }
          />
        }
      />
      {rules ? (
        <RulesDialog rules={rules} open={rulesOpen} onClose={() => setRulesOpen(false)} />
      ) : null}
    </div>
  );
}
