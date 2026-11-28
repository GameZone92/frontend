import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
} from '../../core';
import { DIAMONDS_RULES } from '../rules';
import { DIAMONDS_THEME } from '../theme';
import { DiamondsControls } from './DiamondsControls';
import {
  DiamondsHistory,
  DiamondsHistorySummary,
  DiamondsRecent,
} from './DiamondsHistory';
import { DiamondsStage, DiamondsStatus } from './DiamondsStage';
import { DiamondsStats } from './DiamondsStats';
import { useDiamondsStore, type DiamondsTab } from '../store/diamondsStore';

export function DiamondsFrame() {
  const activeTab = useDiamondsStore((s) => s.activeTab);
  const setActiveTab = useDiamondsStore((s) => s.setActiveTab);

  return (
    <GameFrame
      gameId="diamonds"
      theme={DIAMONDS_THEME}
      controls={
        <FrameControls>
          <DiamondsControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="floor"
          topLeft={<DiamondsStatus />}
          topRight={<DiamondsRecent />}
        >
          <DiamondsStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Diamonds" rules={DIAMONDS_RULES} />}
      below={
        <GameInfoTabs
          value={activeTab}
          onChange={(tab) => setActiveTab(tab as DiamondsTab)}
          aside={<DiamondsHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <DiamondsHistory /> },
            { id: 'stats', label: 'Stats', content: <DiamondsStats /> },
          ]}
        />
      }
    />
  );
}
