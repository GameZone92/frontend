import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { LIMBO_RULES } from '../rules';
import { LIMBO_THEME } from '../theme';
import { LimboControls } from './LimboControls';
import { LimboHistory, LimboHistorySummary, LimboRecent } from './LimboHistory';
import { LimboStage, LimboStatus } from './LimboStage';
import { LimboStats } from './LimboStats';

/** Limbo game frame: controls · stage · footer, with history and stats below. */
export function LimboFrame() {
  return (
    <GameFrame
      gameId="limbo"
      theme={LIMBO_THEME}
      controls={
        <FrameControls>
          <LimboControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="spotlight" topLeft={<LimboStatus />} topRight={<LimboRecent />}>
          <LimboStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Limbo" rules={LIMBO_RULES} />}
      below={
        <GameInfoTabs
          aside={<LimboHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <LimboHistory /> },
            { id: 'stats', label: 'Stats', content: <LimboStats /> },
          ]}
        />
      }
    />
  );
}
