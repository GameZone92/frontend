import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { TOWER_RULES } from '../rules';
import { TOWER_THEME } from '../theme';
import { TowerControls } from './TowerControls';
import { TowerHistory, TowerHistorySummary, TowerRecent } from './TowerHistory';
import { TowerStage, TowerStatus } from './TowerStage';
import { TowerStats } from './TowerStats';

/** Tower game frame: controls · stage · footer, with history and stats below. */
export function TowerFrame() {
  return (
    <GameFrame
      gameId="tower"
      theme={TOWER_THEME}
      controls={
        <FrameControls>
          <TowerControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="floor" topLeft={<TowerStatus />} topRight={<TowerRecent />}>
          <TowerStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Tower" rules={TOWER_RULES} />}
      below={
        <GameInfoTabs
          aside={<TowerHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <TowerHistory /> },
            { id: 'stats', label: 'Stats', content: <TowerStats /> },
          ]}
        />
      }
    />
  );
}
