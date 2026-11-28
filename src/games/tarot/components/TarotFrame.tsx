import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { TAROT_RULES } from '../rules';
import { TAROT_THEME } from '../theme';
import { TarotControls } from './TarotControls';
import { TarotHistory, TarotHistorySummary } from './TarotHistory';
import { TarotStage, TarotStatus, TarotRecent } from './TarotStage';
import { TarotStats } from './TarotStats';

export function TarotFrame() {
  return (
    <GameFrame
      gameId="tarot"
      theme={TAROT_THEME}
      controls={
        <FrameControls>
          <TarotControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          topLeft={<TarotStatus />}
          topRight={<TarotRecent />}
          className="frame-max-sm:min-h-0"
          contentClassName="frame-max-sm:px-0.5 frame-max-sm:py-1"
        >
          <TarotStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Tarot" rules={TAROT_RULES} />}
      below={
        <GameInfoTabs
          aside={<TarotHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <TarotHistory /> },
            { id: 'stats', label: 'Stats', content: <TarotStats /> },
          ]}
        />
      }
    />
  );
}

