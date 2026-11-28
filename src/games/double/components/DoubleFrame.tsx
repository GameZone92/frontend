import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { DOUBLE_RULES } from '../rules';
import { DOUBLE_THEME } from '../theme';
import { DoubleControls } from './DoubleControls';
import { DoubleHistory, DoubleHistorySummary } from './DoubleHistory';
import { DoubleStage, DoubleStatus } from './DoubleStage';
import { DoubleStats } from './DoubleStats';
import { DoubleBetBoards } from './DoubleBetBoards';

/** Double game frame: controls · stage · footer, with bet boards and history/pl below. */
export function DoubleFrame() {
  return (
    <GameFrame
      gameId="double"
      theme={DOUBLE_THEME}
      controls={
        <FrameControls>
          <DoubleControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="spotlight" topLeft={<DoubleStatus />}>
          <DoubleStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Double" rules={DOUBLE_RULES} sound={false} />}
      below={
        <div className="flex flex-col gap-6">
          <DoubleBetBoards />
          <GameInfoTabs
            aside={<DoubleHistorySummary />}
            tabs={[
              { id: 'history', label: 'My Bets', content: <DoubleHistory /> },
              { id: 'stats', label: 'Stats', content: <DoubleStats /> },
            ]}
          />
        </div>
      }
    />
  );
}

