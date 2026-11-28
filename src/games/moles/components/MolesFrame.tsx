import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { MOLES_RULES } from '../rules';
import { MOLES_THEME } from '../theme';
import { MolesControls } from './MolesControls';
import { MolesHistory, MolesHistorySummary, MolesRecent } from './MolesHistory';
import { MolesStage, MolesStatus } from './MolesStage';
import { MolesStats } from './MolesStats';

export function MolesFrame() {
  return (
    <GameFrame
      gameId="moles"
      theme={MOLES_THEME}
      className="g-moles-frame"
      controls={
        <FrameControls>
          <MolesControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="spotlight"
          className="g-moles-stage"
          contentClassName="g-moles-stage-content"
          topLeft={<MolesStatus />}
          topRight={<MolesRecent />}
        >
          <MolesStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Moles" rules={MOLES_RULES} />}
      below={
        <GameInfoTabs
          aside={<MolesHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <MolesHistory /> },
            { id: 'stats', label: 'Stats', content: <MolesStats /> },
          ]}
        />
      }
    />
  );
}
