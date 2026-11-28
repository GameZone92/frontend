import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { MINES_RULES } from '../rules';
import { MINES_THEME } from '../theme';
import { MinesControls } from './MinesControls';
import { MinesHistory, MinesHistorySummary, MinesRecent } from './MinesHistory';
import { MinesStage, MinesStatus } from './MinesStage';
import { MinesStats } from './MinesStats';

/** Mines game frame: controls · stage · footer, with history and stats below. */
export function MinesFrame() {
  return (
    <GameFrame
      gameId="mines"
      theme={MINES_THEME}
      controls={
        <FrameControls>
          <MinesControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="spotlight" topLeft={<MinesStatus />} topRight={<MinesRecent />}>
          <MinesStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Mines" rules={MINES_RULES} />}
      below={
        <GameInfoTabs
          aside={<MinesHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <MinesHistory /> },
            { id: 'stats', label: 'Stats', content: <MinesStats /> },
          ]}
        />
      }
    />
  );
}
