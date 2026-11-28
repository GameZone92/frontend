import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { SLIDE_RULES } from '../rules';
import { SLIDE_THEME } from '../theme';
import { SlideControls } from './SlideControls';
import { SlideHistory, SlideHistorySummary, SlideRecent } from './SlideHistory';
import { SlideLiveBets } from './SlideLiveBets';
import { SlideStage, SlideStatus } from './SlideStage';
import { SlideStats } from './SlideStats';

export function SlideFrame() {
  return (
    <GameFrame
      gameId="slide"
      theme={SLIDE_THEME}
      controls={
        <FrameControls>
          <SlideControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="spotlight"
          topLeft={<SlideStatus />}
          topRight={<SlideRecent />}
        >
          <SlideStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Slide" rules={SLIDE_RULES} />}
      below={
        <GameInfoTabs
          aside={<SlideHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <SlideHistory /> },
            { id: 'players', label: 'Live Players', content: <SlideLiveBets /> },
            { id: 'stats', label: 'Stats', content: <SlideStats /> },
          ]}
        />
      }
    />
  );
}
