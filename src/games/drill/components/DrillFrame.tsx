import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { DRILL_RULES } from '../rules';
import { DRILL_THEME } from '../theme';
import { DrillControls } from './DrillControls';
import {
  DrillHistory,
  DrillHistorySummary,
  DrillRecent,
} from './DrillHistory';
import { DrillStage, DrillStatus } from './DrillStage';
import { DrillStats } from './DrillStats';

export function DrillFrame() {
  return (
    <GameFrame
      gameId="drill"
      theme={DRILL_THEME}
      controls={
        <FrameControls>
          <DrillControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          grid={false}
          contentClassName="!items-stretch !justify-stretch w-full flex-1 flex flex-col p-2 frame-sm:p-4"
          topLeft={<DrillStatus />}
          topRight={<DrillRecent />}
        >
          <DrillStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Drill" rules={DRILL_RULES} />}
      below={
        <GameInfoTabs
          aside={<DrillHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <DrillHistory /> },
            { id: 'stats', label: 'Stats', content: <DrillStats /> },
          ]}
        />
      }
    />
  );
}
