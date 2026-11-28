import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { STELLAR_RUSH_RULES } from '../rules';
import { STELLAR_RUSH_THEME } from '../theme';
import { StellarRushControls } from './StellarRushControls';
import {
  StellarRushHistory,
  StellarRushHistorySummary,
} from './StellarRushHistory';
import {
  StellarRushRecent,
  StellarRushStage,
  StellarRushStatus,
} from './StellarRushStage';
import { StellarRushStats } from './StellarRushStats';

export function StellarRushFrame() {
  return (
    <GameFrame
      gameId="stellar-rush"
      theme={STELLAR_RUSH_THEME}
      controls={
        <FrameControls>
          <StellarRushControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="none"
          topLeft={<StellarRushStatus />}
          topRight={<StellarRushRecent />}
          className="frame-max-sm:min-h-0"
          contentClassName="frame-max-sm:px-0.5 frame-max-sm:py-1"
        >
          <StellarRushStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Stellar Rush" rules={STELLAR_RUSH_RULES} />}
      below={
        <GameInfoTabs
          aside={<StellarRushHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <StellarRushHistory /> },
            { id: 'stats', label: 'Stats', content: <StellarRushStats /> },
          ]}
        />
      }
    />
  );
}

