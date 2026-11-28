import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { CHICKEN_RULES } from '../rules';
import { CHICKEN_THEME } from '../theme';
import { ChickenControls } from './ChickenControls';
import { ChickenHistory, ChickenHistorySummary } from './ChickenHistory';
import { ChickenRecent } from './ChickenRecent';
import { ChickenStage } from './ChickenStage';
import { ChickenStats } from './ChickenStats';
import { ChickenStatus } from './ChickenStatus';

export function ChickenFrame() {
  return (
    <GameFrame
      gameId="chicken"
      theme={CHICKEN_THEME}
      controls={
        <FrameControls>
          <ChickenControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          contentClassName="!p-0 !items-stretch !justify-stretch w-full h-full"
          topLeft={<ChickenStatus />}
          topRight={<ChickenRecent />}
        >
          <ChickenStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Chicken" rules={CHICKEN_RULES} />}
      below={
        <GameInfoTabs
          aside={<ChickenHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <ChickenHistory /> },
            { id: 'stats', label: 'Stats', content: <ChickenStats /> },
          ]}
        />
      }
    />
  );
}
