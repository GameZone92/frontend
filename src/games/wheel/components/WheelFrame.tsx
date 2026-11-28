import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { WHEEL_RULES } from '../rules';
import { WHEEL_THEME } from '../theme';
import { WheelControls } from './WheelControls';
import { WheelHistory, WheelHistorySummary, WheelRecent } from './WheelHistory';
import { WheelStage, WheelStatus } from './WheelStage';
import { WheelStats } from './WheelStats';

/** Wheel game frame: controls · stage · footer, with history and stats below. */
export function WheelFrame() {
  return (
    <GameFrame
      gameId="wheel"
      theme={WHEEL_THEME}
      controls={
        <FrameControls>
          <WheelControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="floor" topLeft={<WheelStatus />} topRight={<WheelRecent />}>
          <WheelStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Wheel" rules={WHEEL_RULES} />}
      below={
        <GameInfoTabs
          aside={<WheelHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <WheelHistory /> },
            { id: 'stats', label: 'Stats', content: <WheelStats /> },
          ]}
        />
      }
    />
  );
}
