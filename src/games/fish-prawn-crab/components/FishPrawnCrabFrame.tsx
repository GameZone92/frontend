import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { FISH_PRAWN_CRAB_RULES } from '../rules';
import { FISH_PRAWN_CRAB_THEME } from '../theme';
import { FishPrawnCrabControls } from './FishPrawnCrabControls';
import { FishPrawnCrabHistory, FishPrawnCrabHistorySummary } from './FishPrawnCrabHistory';
import { FishPrawnCrabPlayers } from './FishPrawnCrabPlayers';
import { FishPrawnCrabShares, FishPrawnCrabStage } from './FishPrawnCrabStage';
import { FishPrawnCrabStats } from './FishPrawnCrabStats';

/** Fish Prawn Crab game frame: stage over controls · footer, the round's bets beside it, history and stats below. */
export function FishPrawnCrabFrame() {
  return (
    <GameFrame
      gameId="fish-prawn-crab"
      theme={FISH_PRAWN_CRAB_THEME}
      layout="stacked"
      stage={
        <FrameStage
          backdrop="none"
          className="fpc-stage"
          topRight={<FishPrawnCrabShares />}
          contentClassName="py-2 frame-sm:py-2.5"
        >
          <FishPrawnCrabStage />
        </FrameStage>
      }
      controls={<FishPrawnCrabControls />}
      footer={<FrameFooter title="Fish Prawn Crab" rules={FISH_PRAWN_CRAB_RULES} />}
      aside={<FishPrawnCrabPlayers />}
      below={
        <GameInfoTabs
          aside={<FishPrawnCrabHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <FishPrawnCrabHistory /> },
            { id: 'stats', label: 'Stats', content: <FishPrawnCrabStats /> },
          ]}
        />
      }
    />
  );
}
