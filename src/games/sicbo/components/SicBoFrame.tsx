import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { SICBO_RULES } from '../rules';
import { SICBO_THEME } from '../theme';
import { SicBoControls } from './SicBoControls';
import { SicBoHistory, SicBoHistorySummary } from './SicBoHistory';
import { SicBoPlayers } from './SicBoPlayers';
import { SicBoRecent, SicBoRolls, SicBoStage } from './SicBoStage';
import { SicBoStats } from './SicBoStats';

/** Sic Bo game frame: stage over controls · footer, the table's bets beside it, history and stats below. */
export function SicBoFrame() {
  return (
    <GameFrame
      gameId="sicbo"
      theme={SICBO_THEME}
      layout="stacked"
      stage={
        <FrameStage
          backdrop="none"
          className="sb-stage"
          topLeft={<SicBoRecent />}
          topRight={<SicBoRolls />}
          contentClassName="py-2 frame-sm:py-2.5"
        >
          <SicBoStage />
        </FrameStage>
      }
      controls={<SicBoControls />}
      footer={<FrameFooter title="Sic Bo" rules={SICBO_RULES} />}
      aside={<SicBoPlayers />}
      below={
        <GameInfoTabs
          aside={<SicBoHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <SicBoHistory /> },
            { id: 'stats', label: 'Stats', content: <SicBoStats /> },
          ]}
        />
      }
    />
  );
}
