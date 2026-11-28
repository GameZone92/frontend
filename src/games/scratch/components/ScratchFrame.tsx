import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { SCRATCH_RULES } from '../rules';
import { SCRATCH_THEME } from '../theme';
import { ScratchControls } from './ScratchControls';
import { ScratchHistory, ScratchHistorySummary, ScratchRecent } from './ScratchHistory';
import { ScratchStage, ScratchStatus } from './ScratchStage';
import { ScratchStats } from './ScratchStats';

/** Scratch Cards game frame: controls · stage · footer, with history and stats below. */
export function ScratchFrame() {
  return (
    <GameFrame
      gameId="scratch"
      theme={SCRATCH_THEME}
      controls={
        <FrameControls>
          <ScratchControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="spotlight" topLeft={<ScratchStatus />} topRight={<ScratchRecent />}>
          <ScratchStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Scratch Cards" rules={SCRATCH_RULES} sound={false} />}
      below={
        <GameInfoTabs
          aside={<ScratchHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <ScratchHistory /> },
            { id: 'stats', label: 'Stats', content: <ScratchStats /> },
          ]}
        />
      }
    />
  );
}
