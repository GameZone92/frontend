import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { SNAKES_RULES } from '../rules';
import { SNAKES_THEME } from '../theme';
import { SnakesControls } from './SnakesControls';
import {
  SnakesHistory,
  SnakesHistorySummary,
  SnakesRecent,
} from './SnakesHistory';
import { SnakesStage, SnakesStatus } from './SnakesStage';
import { SnakesStats } from './SnakesStats';

export function SnakesFrame() {
  return (
    <GameFrame
      gameId="snakes"
      theme={SNAKES_THEME}
      controls={
        <FrameControls>
          <SnakesControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="floor"
          topLeft={<SnakesStatus />}
          topRight={<SnakesRecent />}
        >
          <SnakesStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Snakes" rules={SNAKES_RULES} />}
      below={
        <GameInfoTabs
          aside={<SnakesHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <SnakesHistory /> },
            { id: 'stats', label: 'Stats', content: <SnakesStats /> },
          ]}
        />
      }
    />
  );
}
