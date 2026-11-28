import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { RPS_RULES } from '../rules';
import { RPS_THEME } from '../theme';
import { RpsControls } from './RpsControls';
import { RpsHistory, RpsHistorySummary, RpsRecent } from './RpsHistory';
import { RpsStage, RpsStatus } from './RpsStage';
import { RpsStats } from './RpsStats';

/** Rock Paper Scissors frame: controls · stage · footer, with history and stats below. */
export function RpsFrame() {
  return (
    <GameFrame
      gameId="rps"
      theme={RPS_THEME}
      controls={
        <FrameControls>
          <RpsControls />
        </FrameControls>
      }
      stage={
        <FrameStage topLeft={<RpsStatus />} topRight={<RpsRecent />}>
          <RpsStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Rock Paper Scissors" rules={RPS_RULES} />}
      below={
        <GameInfoTabs
          aside={<RpsHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <RpsHistory /> },
            { id: 'stats', label: 'Stats', content: <RpsStats /> },
          ]}
        />
      }
    />
  );
}
