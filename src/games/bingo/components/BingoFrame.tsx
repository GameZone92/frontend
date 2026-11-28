import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { BINGO_RULES } from '../rules';
import { BINGO_THEME } from '../theme';
import { BingoControls } from './BingoControls';
import { BingoHistory, BingoHistorySummary, BingoRecent } from './BingoHistory';
import { BingoStage, BingoStatus } from './BingoStage';
import { BingoStats } from './BingoStats';

/** Bingo game frame: controls · stage · footer, with history and stats below. */
export function BingoFrame() {
  return (
    <GameFrame
      gameId="bingo"
      theme={BINGO_THEME}
      controls={
        <FrameControls>
          <BingoControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="void" topLeft={<BingoStatus />} topRight={<BingoRecent />}>
          <BingoStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Bingo" rules={BINGO_RULES} />}
      below={
        <GameInfoTabs
          aside={<BingoHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <BingoHistory /> },
            { id: 'stats', label: 'Stats', content: <BingoStats /> },
          ]}
        />
      }
    />
  );
}
