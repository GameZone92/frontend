import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { JADE_RULES } from '../rules';
import { JADE_THEME } from '../theme';
import { JadeControls } from './JadeControls';
import { JadeHistory, JadeHistorySummary, JadeRecent } from './JadeHistory';
import { JadeStage, JadeStatus } from './JadeStage';
import { JadeStats } from './JadeStats';

/** Jade game frame: controls · stage · footer, with history and stats below. */
export function JadeFrame() {
  return (
    <GameFrame
      gameId="jade"
      theme={JADE_THEME}
      controls={<JadeControls />}
      stage={
        <FrameStage
          backdrop="none"
          className="g-jade-stage"
          contentClassName="g-jade-stage-content"
          topLeft={<JadeStatus />}
          topRight={<JadeRecent />}
        >
          <JadeStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Jade" rules={JADE_RULES} />}
      below={
        <GameInfoTabs
          aside={<JadeHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <JadeHistory /> },
            { id: 'stats', label: 'Stats', content: <JadeStats /> },
          ]}
        />
      }
    />
  );
}
