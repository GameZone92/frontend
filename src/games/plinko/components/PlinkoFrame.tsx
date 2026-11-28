import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { PLINKO_RULES } from '../rules';
import { PLINKO_THEME } from '../theme';
import { PlinkoControls } from './PlinkoControls';
import { PlinkoHistory, PlinkoHistorySummary, PlinkoRecent } from './PlinkoHistory';
import { PlinkoStage, PlinkoStatus } from './PlinkoStage';
import { PlinkoStats } from './PlinkoStats';

/** Plinko game frame: controls · stage · footer, with history and stats below. */
export function PlinkoFrame() {
  return (
    <GameFrame
      gameId="plinko"
      theme={PLINKO_THEME}
      controls={
        <FrameControls>
          <PlinkoControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="floor" topLeft={<PlinkoStatus />} topRight={<PlinkoRecent />}>
          <PlinkoStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Plinko" rules={PLINKO_RULES} sound={false} />}
      below={
        <GameInfoTabs
          aside={<PlinkoHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <PlinkoHistory /> },
            { id: 'stats', label: 'Stats', content: <PlinkoStats /> },
          ]}
        />
      }
    />
  );
}
