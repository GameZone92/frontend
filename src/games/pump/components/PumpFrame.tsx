import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { PUMP_RULES } from '../rules';
import { PUMP_THEME } from '../theme';
import { PumpControls } from './PumpControls';
import {
  PumpHistory,
  PumpHistorySummary,
  PumpRecent,
} from './PumpHistory';
import { PumpStage, PumpStatus } from './PumpStage';
import { PumpStats } from './PumpStats';

export function PumpFrame() {
  return (
    <GameFrame
      gameId="pump"
      theme={PUMP_THEME}
      controls={
        <FrameControls>
          <PumpControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="spotlight"
          topLeft={<PumpStatus />}
          topRight={<PumpRecent />}
        >
          <PumpStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Pump" rules={PUMP_RULES} />}
      below={
        <GameInfoTabs
          aside={<PumpHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <PumpHistory /> },
            { id: 'stats', label: 'Stats', content: <PumpStats /> },
          ]}
        />
      }
    />
  );
}
