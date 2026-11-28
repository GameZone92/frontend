import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { BACCARAT_RULES } from '../rules';
import { BACCARAT_THEME } from '../theme';
import { BaccaratControls } from './BaccaratControls';
import { BaccaratHistory, BaccaratHistorySummary, BaccaratRecent } from './BaccaratHistory';
import { BaccaratStage, BaccaratStatus } from './BaccaratStage';
import { BaccaratStats } from './BaccaratStats';

/** Baccarat game frame: controls · stage · footer, with history and stats below. */
export function BaccaratFrame() {
  return (
    <GameFrame
      gameId="baccarat"
      theme={BACCARAT_THEME}
      controls={
        <FrameControls>
          <BaccaratControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="felt" topLeft={<BaccaratStatus />} topRight={<BaccaratRecent />}>
          <BaccaratStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Baccarat" rules={BACCARAT_RULES} />}
      below={
        <GameInfoTabs
          aside={<BaccaratHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <BaccaratHistory /> },
            { id: 'stats', label: 'Stats', content: <BaccaratStats /> },
          ]}
        />
      }
    />
  );
}
