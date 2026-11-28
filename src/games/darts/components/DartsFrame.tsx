import { FrameControls, FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { DARTS_RULES } from '../rules';
import { DARTS_THEME } from '../theme';
import { DartsControls } from './DartsControls';
import { DartsHistory, DartsHistorySummary, DartsRecent } from './DartsHistory';
import { DartsStage, DartsStatus } from './DartsStage';
import { DartsStats } from './DartsStats';

/** Darts game frame: controls · stage · footer, with history and stats below. */
export function DartsFrame() {
  return (
    <GameFrame
      gameId="darts"
      theme={DARTS_THEME}
      controls={
        <FrameControls>
          <DartsControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          className="g-darts-stage"
          contentClassName="g-darts-stage-content"
          topLeft={<DartsStatus />}
          topRight={<DartsRecent />}
        >
          <DartsStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Darts" rules={DARTS_RULES} />}
      below={
        <GameInfoTabs
          aside={<DartsHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <DartsHistory /> },
            { id: 'stats', label: 'Stats', content: <DartsStats /> },
          ]}
        />
      }
    />
  );
}
