import { useEffect } from 'react';
import {
  FrameControls,
  FrameFooter,
  FrameStage,
  GameFrame,
  GameInfoTabs,
  useHasUser,
  useIsDemoSession,
} from '../../core';
import { TWIST_RULES } from '../rules';
import { TWIST_THEME } from '../theme';
import { useTwistStore } from '../store/twistStore';
import { TwistControls } from './TwistControls';
import {
  TwistHistory,
  TwistRecent,
} from './TwistHistory';
import { TwistStage, TwistStatus } from './TwistStage';
import { TwistStats } from './TwistStats';

export function TwistFrame() {
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();
  const hydrate = useTwistStore((s) => s.hydrate);

  useEffect(() => {
    if (!isDemo && hasUser) {
      void hydrate();
    }
  }, [isDemo, hasUser, hydrate]);

  return (
    <GameFrame
      gameId="twist"
      theme={TWIST_THEME}
      controls={
        <FrameControls>
          <TwistControls />
        </FrameControls>
      }
      stage={
        <FrameStage
          backdrop="floor"
          topLeft={<TwistStatus />}
          topRight={<TwistRecent />}
          className="frame-max-sm:min-h-0"
          contentClassName="frame-max-sm:px-2 frame-max-sm:py-2"
        >
          <TwistStage />
        </FrameStage>
      }
      footer={<FrameFooter title="Twist" rules={TWIST_RULES} />}
      below={
        <GameInfoTabs
          tabs={[
            { id: 'history', label: 'My Bets', content: <TwistHistory /> },
            { id: 'stats', label: 'Stats', content: <TwistStats /> },
          ]}
        />
      }
    />
  );
}
