import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { BARS_RULES } from '../rules';
import { BARS_THEME } from '../theme';
import { BarsControls } from './BarsControls';
import {
  BarsHistory,
  BarsRecent,
} from './BarsHistory';
import { BarsStage, BarsStatus } from './BarsStage';
import { BarsStats } from './BarsStats';

export function BarsFrame() {
  return (
    <GameFrame
      gameId="bars"
      theme={BARS_THEME}
      controls={
        <FrameControls>
          <BarsControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="floor"
          topLeft={<BarsStatus />}
          topRight={<BarsRecent />}
          className="frame-max-sm:min-h-0"
          contentClassName="frame-max-sm:px-2 frame-max-sm:py-2"
        >
          <BarsStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Bars" rules={BARS_RULES} />}
      below={
        <GameInfoTabs
          tabs={[
            { id: 'history', label: 'My Bets', content: <BarsHistory /> },
            { id: 'stats', label: 'Stats', content: <BarsStats /> },
          ]}
        />
      }
    />
  );
}
