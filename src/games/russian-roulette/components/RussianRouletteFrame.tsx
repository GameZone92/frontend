import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { RUSSIAN_ROULETTE_RULES } from '../rules';
import { RUSSIAN_ROULETTE_THEME } from '../theme';
import { RussianRouletteControls } from './RussianRouletteControls';
import {
  RussianRouletteHistory,
  RussianRouletteHistorySummary,
  RussianRouletteRecent,
} from './RussianRouletteHistory';
import { RussianRouletteStage, RussianRouletteStatus } from './RussianRouletteStage';
import { RussianRouletteStats } from './RussianRouletteStats';

/** Russian Roulette frame: controls · stage · footer, with history and stats below. */
export function RussianRouletteFrame() {
  return (
    <GameFrame
      gameId="bullet"
      theme={RUSSIAN_ROULETTE_THEME}
      controls={
        <FrameControls>
          <RussianRouletteControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          topLeft={<RussianRouletteStatus />}
          topRight={<RussianRouletteRecent />}
          contentClassName="p-0 frame-sm:p-0"
        >
          <RussianRouletteStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Bullet" rules={RUSSIAN_ROULETTE_RULES} />}
      below={
        <GameInfoTabs
          aside={<RussianRouletteHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <RussianRouletteHistory /> },
            { id: 'stats', label: 'Stats', content: <RussianRouletteStats /> },
          ]}
        />
      }
    />
  );
}
