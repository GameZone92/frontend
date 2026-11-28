import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { COINFLIP_RULES } from '../rules';
import { COINFLIP_THEME } from '../theme';
import { CoinflipControls } from './CoinflipControls';
import { CoinflipHistory, CoinflipHistorySummary, CoinflipRecent } from './CoinflipHistory';
import { CoinflipStage, CoinflipStatus } from './CoinflipStage';
import { CoinflipStats } from './CoinflipStats';

/** Coin Flip game frame: controls · stage · footer, with history and stats below. */
export function CoinflipFrame() {
  return (
    <GameFrame
      gameId="coinflip"
      theme={COINFLIP_THEME}
      controls={
        <FrameControls>
          <CoinflipControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="floor" topLeft={<CoinflipStatus />} topRight={<CoinflipRecent />}>
          <CoinflipStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Coin Flip" rules={COINFLIP_RULES} />}
      below={
        <GameInfoTabs
          aside={<CoinflipHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <CoinflipHistory /> },
            { id: 'stats', label: 'Stats', content: <CoinflipStats /> },
          ]}
        />
      }
    />
  );
}
