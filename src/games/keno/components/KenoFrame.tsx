import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { KENO_RULES } from '../rules';
import { KENO_THEME } from '../theme';
import { KenoControls } from './KenoControls';
import { KenoHistory, KenoHistorySummary, KenoRecent } from './KenoHistory';
import { KenoStage, KenoStatus } from './KenoStage';
import { KenoStats } from './KenoStats';

/** Keno game frame: controls · stage · footer, with history and stats below. */
export function KenoFrame() {
  return (
    <GameFrame
      gameId="keno"
      theme={KENO_THEME}
      controls={
        <FrameControls>
          <KenoControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="void" topLeft={<KenoStatus />} topRight={<KenoRecent />}>
          <KenoStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Keno" rules={KENO_RULES} />}
      below={
        <GameInfoTabs
          aside={<KenoHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <KenoHistory /> },
            { id: 'stats', label: 'Stats', content: <KenoStats /> },
          ]}
        />
      }
    />
  );
}
