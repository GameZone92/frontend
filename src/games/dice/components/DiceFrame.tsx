import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { DICE_RULES } from '../rules';
import { DICE_THEME } from '../theme';
import { DiceControls } from './DiceControls';
import { DiceHistory, DiceHistorySummary, DiceRecent } from './DiceHistory';
import { DiceStage, DiceStatus } from './DiceStage';
import { DiceStats } from './DiceStats';

/** Dice game frame: controls · stage · footer, with history and stats below. */
export function DiceFrame() {
  return (
    <GameFrame
      gameId="dice"
      theme={DICE_THEME}
      controls={
        <FrameControls>
          <DiceControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="floor" topLeft={<DiceStatus />} topRight={<DiceRecent />}>
          <DiceStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Dice" rules={DICE_RULES} />}
      below={
        <GameInfoTabs
          aside={<DiceHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <DiceHistory /> },
            { id: 'stats', label: 'Stats', content: <DiceStats /> },
          ]}
        />
      }
    />
  );
}
