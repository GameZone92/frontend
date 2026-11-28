import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { IN_OUT_RULES } from '../rules';
import { IN_OUT_THEME } from '../theme';
import { InOutControls } from './InOutControls';
import { InOutHistory, InOutHistorySummary, InOutRecent } from './InOutHistory';
import { InOutLiveBets } from './InOutLiveBets';
import { InOutStage, InOutStatus } from './InOutStage';
import { InOutStats } from './InOutStats';

export function InOutFrame() {
  return (
    <GameFrame
      gameId="in-out"
      theme={IN_OUT_THEME}
      controls={
        <FrameControls>
          <InOutControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="felt"
          topLeft={<InOutStatus />}
          topRight={<InOutRecent />}
        >
          <InOutStage />
        </FrameStage>
      }
      footer={<FrameFooter title="In-Out" rules={IN_OUT_RULES} />}
      below={
        <GameInfoTabs
          aside={<InOutHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <InOutHistory /> },
            { id: 'players', label: 'Live Players', content: <InOutLiveBets /> },
            { id: 'stats', label: 'Stats', content: <InOutStats /> },
          ]}
        />
      }
    />
  );
}
