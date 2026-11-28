import { FrameControls, FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { BUBBLE_SHOOTER_RULES } from '../rules';
import { BUBBLE_SHOOTER_THEME } from '../theme';
import { BubbleShooterControls } from './BubbleShooterControls';
import { BubbleShooterHistory, BubbleShooterHistorySummary, BubbleShooterRecent } from './BubbleShooterHistory';
import { BubbleShooterStage, BubbleShooterStatus } from './BubbleShooterStage';
import { BubbleShooterStats } from './BubbleShooterStats';

/** Bubble Shooter frame: controls (no Manual / Auto tabs: every chop is played by hand) · stage · footer, with history and stats below. */
export function BubbleShooterFrame() {
  return (
    <GameFrame
      gameId="bubble-shooter"
      theme={BUBBLE_SHOOTER_THEME}
      controls={
        <FrameControls>
          <BubbleShooterControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          topLeft={<BubbleShooterStatus />}
          topRight={<BubbleShooterRecent />}
          // Static and edge to edge, so the stone walls (positioned against the stage) run its whole height and width.
          contentClassName="static justify-center px-0 frame-sm:px-0"
        >
          <BubbleShooterStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Bubble Shooter" rules={BUBBLE_SHOOTER_RULES} />}
      below={
        <GameInfoTabs
          aside={<BubbleShooterHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <BubbleShooterHistory /> },
            { id: 'stats', label: 'Stats', content: <BubbleShooterStats /> },
          ]}
        />
      }
    />
  );
}
