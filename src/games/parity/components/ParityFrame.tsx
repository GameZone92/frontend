import {
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { PARITY_RULES } from '../rules';
import { PARITY_THEME } from '../theme';
import { ParityControls } from './ParityControls';
import { ParityHistory, ParityHistorySummary } from './ParityHistory';
import { ParityPlayers } from './ParityPlayers';
import { ParityStage } from './ParityStage';
import { ParityStats } from './ParityStats';

export function ParityFrame() {
  return (
    <GameFrame
      gameId="parity"
      theme={PARITY_THEME}
      layout="stacked"
      stage={
        <FrameStage
          backdrop="none"
          contentClassName="p-2 sm:p-4 justify-start"
        >
          <ParityStage />
        </FrameStage>
      }
      controls={<ParityControls />}
      aside={<ParityPlayers />}
      footer={<FrameFooter title="Parity" rules={PARITY_RULES} />}
      below={
        <GameInfoTabs
          aside={<ParityHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <ParityHistory /> },
            { id: 'stats', label: 'Stats', content: <ParityStats /> },
          ]}
        />
      }
    />
  );
}
