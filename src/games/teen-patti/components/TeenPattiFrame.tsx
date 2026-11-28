import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { TEEN_PATTI_RULES } from '../rules';
import { TEEN_PATTI_THEME } from '../theme';
import { TeenPattiControls } from './TeenPattiControls';
import { TeenPattiHistory, TeenPattiHistorySummary } from './TeenPattiHistory';
import { TeenPattiPlayers } from './TeenPattiPlayers';
import { TeenPattiStage } from './TeenPattiStage';
import { TeenPattiStats } from './TeenPattiStats';

/** Teen Patti game frame: stage over controls · footer, the round's bets beside it, history and stats below. */
export function TeenPattiFrame() {
  return (
    <GameFrame
      gameId="teen-patti"
      theme={TEEN_PATTI_THEME}
      layout="stacked"
      stage={
        <FrameStage backdrop="none">
          <TeenPattiStage />
        </FrameStage>
      }
      controls={<TeenPattiControls />}
      footer={<FrameFooter title="Teen Patti" rules={TEEN_PATTI_RULES} />}
      aside={<TeenPattiPlayers />}
      below={
        <GameInfoTabs
          aside={<TeenPattiHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <TeenPattiHistory /> },
            { id: 'stats', label: 'Stats', content: <TeenPattiStats /> },
          ]}
        />
      }
    />
  );
}
