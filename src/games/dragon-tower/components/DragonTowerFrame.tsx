import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { DRAGON_TOWER_RULES } from '../rules';
import { DRAGON_TOWER_THEME } from '../theme';
import { DragonTowerControls } from './DragonTowerControls';
import {
  DragonTowerHistory,
  DragonTowerRecentResults,
  DragonTowerSummary,
} from './DragonTowerHistory';
import { DragonTowerStage, DragonTowerStatus } from './DragonTowerStage';
import { DragonTowerStats } from './DragonTowerStats';

export function DragonTowerFrame() {
  return (
    <GameFrame
      gameId="dragon-tower"
      theme={DRAGON_TOWER_THEME}
      controls={
        <FrameControls>
          <DragonTowerControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="void"
          topLeft={<DragonTowerStatus />}
          topRight={<DragonTowerRecentResults />}
        >
          <DragonTowerStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Dragon Tower" rules={DRAGON_TOWER_RULES} />}
      below={
        <GameInfoTabs
          aside={<DragonTowerSummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <DragonTowerHistory /> },
            { id: 'stats', label: 'Stats', content: <DragonTowerStats /> },
          ]}
        />
      }
    />
  );
}
