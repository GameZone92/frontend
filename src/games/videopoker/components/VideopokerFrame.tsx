import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { VIDEOPOKER_RULES } from '../rules';
import { VIDEOPOKER_THEME } from '../theme';
import { VideopokerControls } from './VideopokerControls';
import { VideopokerHistory, VideopokerHistorySummary, VideopokerRecent } from './VideopokerHistory';
import { VideopokerStage, VideopokerStatus } from './VideopokerStage';
import { VideopokerStats } from './VideopokerStats';

/** Video Poker game frame: controls · stage · footer, with history and stats below. */
export function VideopokerFrame() {
  return (
    <GameFrame
      gameId="videopoker"
      theme={VIDEOPOKER_THEME}
      controls={
        <FrameControls>
          <VideopokerControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="felt" topLeft={<VideopokerStatus />} topRight={<VideopokerRecent />}>
          <VideopokerStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Video Poker" rules={VIDEOPOKER_RULES} />}
      below={
        <GameInfoTabs
          aside={<VideopokerHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <VideopokerHistory /> },
            { id: 'stats', label: 'Stats', content: <VideopokerStats /> },
          ]}
        />
      }
    />
  );
}
