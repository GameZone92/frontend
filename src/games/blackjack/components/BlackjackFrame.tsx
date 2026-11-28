import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { BLACKJACK_RULES } from '../rules';
import { BLACKJACK_THEME } from '../theme';
import { BlackjackControls } from './BlackjackControls';
import { BlackjackHistory, BlackjackHistorySummary, BlackjackRecent } from './BlackjackHistory';
import { BlackjackStage, BlackjackStatus } from './BlackjackStage';
import { BlackjackStats } from './BlackjackStats';

/** Blackjack game frame: controls · stage · footer, with history and stats below. */
export function BlackjackFrame() {
  return (
    <GameFrame
      gameId="blackjack"
      theme={BLACKJACK_THEME}
      controls={
        <FrameControls>
          <BlackjackControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="felt" topLeft={<BlackjackStatus />} topRight={<BlackjackRecent />}>
          <BlackjackStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Blackjack" rules={BLACKJACK_RULES} />}
      below={
        <GameInfoTabs
          aside={<BlackjackHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <BlackjackHistory /> },
            { id: 'stats', label: 'Stats', content: <BlackjackStats /> },
          ]}
        />
      }
    />
  );
}
