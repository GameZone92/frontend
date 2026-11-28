import { FrameFooter, FrameStage, GameFrame, GameInfoTabs } from '../../core';
import { COLOR_ORBIT_RULES } from '../rules';
import { COLOR_ORBIT_THEME } from '../theme';
import { ColorOrbitControls } from './ColorOrbitControls';
import { ColorOrbitHistory, ColorOrbitHistorySummary, ColorOrbitRecent } from './ColorOrbitHistory';
import { ColorOrbitStage, ColorOrbitStatus } from './ColorOrbitStage';
import { ColorOrbitStats } from './ColorOrbitStats';

/** Ring of Fortune frame: controls, wheel stage, footer and round history. */
export function ColorOrbitFrame() {
  return (
    <GameFrame
      gameId="color-orbit"
      theme={COLOR_ORBIT_THEME}
      controls={<ColorOrbitControls />}
      stage={
        <FrameStage
          backdrop="floor"
          topLeft={<ColorOrbitStatus />}
          topRight={<ColorOrbitRecent />}
          contentClassName="justify-center"
        >
          <ColorOrbitStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Ring of Fortune" rules={COLOR_ORBIT_RULES} />}
      below={
        <GameInfoTabs
          aside={<ColorOrbitHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <ColorOrbitHistory /> },
            { id: 'stats', label: 'Stats', content: <ColorOrbitStats /> },
          ]}
        />
      }
    />
  );
}
