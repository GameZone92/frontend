import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { COLOR_DICE_RULES } from '../rules';
import { COLOR_DICE_THEME } from '../theme';
import { ColorDiceControls } from './ColorDiceControls';
import { ColorDiceHistory, ColorDiceHistorySummary, ColorDiceRecent } from './ColorDiceHistory';
import { ColorDiceStage, ColorDiceStatus } from './ColorDiceStage';
import { ColorDiceStats } from './ColorDiceStats';

/** Color Dice game frame: controls · stage · footer, with history and stats below. */
export function ColorDiceFrame() {
  return (
    <GameFrame
      gameId="color-dice"
      theme={COLOR_DICE_THEME}
      controls={<ColorDiceControls />}
      stage={
        <FrameStage
          backdrop="none"
          contentClassName="static"
          topLeft={<ColorDiceStatus />}
          topRight={<ColorDiceRecent />}
        >
          <ColorDiceStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Color Dice" rules={COLOR_DICE_RULES} />}
      below={
        <GameInfoTabs
          aside={<ColorDiceHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <ColorDiceHistory /> },
            { id: 'stats', label: 'Stats', content: <ColorDiceStats /> },
          ]}
        />
      }
    />
  );
}
