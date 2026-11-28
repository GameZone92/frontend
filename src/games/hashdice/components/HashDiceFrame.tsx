import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { HASH_DICE_RULES } from '../rules';
import { HASH_DICE_THEME } from '../theme';
import { HashDiceControls } from './HashDiceControls';
import {
  HashDiceHistory,
  HashDiceHistorySummary,
  HashDiceRecent,
} from './HashDiceHistory';
import { HashDiceStage, HashDiceStatus } from './HashDiceStage';
import { HashDiceStats } from './HashDiceStats';
import { HashDiceBetSlip } from './HashDiceBetSlip';

export function HashDiceFrame() {
  return (
    <>
      <GameFrame
        gameId="hashdice"
        theme={HASH_DICE_THEME}
        controls={
          <FrameControls>
            <HashDiceControls />
          </FrameControls>
        }
        stage={
          <FrameStage
            backdrop="spotlight"
            topLeft={<HashDiceStatus />}
            topRight={<HashDiceRecent />}
            contentClassName="p-0 frame-sm:p-0"
          >
            <HashDiceStage />
          </FrameStage>
        }
        footer={<FrameFooter title="Hash Dice" rules={HASH_DICE_RULES} />}
        below={
          <GameInfoTabs
            aside={<HashDiceHistorySummary />}
            tabs={[
              { id: 'history', label: 'My Bets', content: <HashDiceHistory /> },
              { id: 'stats', label: 'Stats', content: <HashDiceStats /> },
            ]}
          />
        }
      />
      <HashDiceBetSlip />
    </>
  );
}
