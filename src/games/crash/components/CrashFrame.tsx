import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { CRASH_RULES } from '../rules';
import { CRASH_THEME } from '../theme';
import { CrashControls } from './CrashControls';
import { CrashHistory, CrashHistorySummary, CrashRecent } from './CrashHistory';
import { CrashStage, CrashStatus } from './CrashStage';
import { CrashStats } from './CrashStats';
import { PlayersList } from './PlayersList';

/** Crash game frame: controls · stage · footer, with history, players and stats below. */
export function CrashFrame() {
  return (
    <GameFrame
      gameId="crash"
      theme={CRASH_THEME}
      controls={
        <FrameControls>
          <CrashControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="spotlight"
          topLeft={<CrashStatus />}
          topRight={<CrashRecent />}
          contentClassName="p-0 frame-sm:p-0"
        >
          <CrashStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Crash" rules={CRASH_RULES} />}
      below={
        <GameInfoTabs
          aside={<CrashHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <CrashHistory /> },
            { id: 'players', label: 'Live Players', content: <PlayersList /> },
            { id: 'stats', label: 'Stats', content: <CrashStats /> },
          ]}
        />
      }
    />
  );
}
