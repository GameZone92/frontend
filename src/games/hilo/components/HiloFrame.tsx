import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { HILO_RULES } from '../rules';
import { HILO_THEME } from '../theme';
import { HiloControls } from './HiloControls';
import { HiloHistory, HiloHistorySummary, HiloRecent } from './HiloHistory';
import { HiloStage, HiloStatus } from './HiloStage';
import { HiloStats } from './HiloStats';

/** Hi-Lo game frame: controls · stage · footer, with history and stats below. */
export function HiloFrame() {
  return (
    <GameFrame
      gameId="hilo"
      theme={HILO_THEME}
      controls={
        <FrameControls>
          <HiloControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="felt" topLeft={<HiloStatus />} topRight={<HiloRecent />}>
          <HiloStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Hi-Lo" rules={HILO_RULES} />}
      below={
        <GameInfoTabs
          aside={<HiloHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <HiloHistory /> },
            { id: 'stats', label: 'Stats', content: <HiloStats /> },
          ]}
        />
      }
    />
  );
}
