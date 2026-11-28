import { Component, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode, type RefObject } from 'react';
import {
  ChartIcon,
  CoinIcon,
  FrameControls,
  FrameFooter,
  FrameStage,
  GameButton,
  GameFrame,
  GameInfoTabs,
  GameModal,
  HistoryIcon,
} from '../../core';
import { SLOTS_SAMURAI_RULES } from '../rules';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { SLOTS_SAMURAI_THEME } from '../theme';
import { PaytableDialog } from './PaytableDialog';
import { SlotsSamuraiControls } from './SlotsSamuraiControls';
import { SlotsSamuraiHistory, SlotsSamuraiHistorySummary, SlotsSamuraiRecent } from './SlotsSamuraiHistory';
import { SlotsSamuraiStage, SlotsSamuraiStatus } from './SlotsSamuraiStage';
import { SlotsSamuraiStats } from './SlotsSamuraiStats';

const FullscreenIcon = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {on ? (
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    ) : (
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    )}
  </svg>
);

/** Keeps a broken render from taking the page down; offers a reload of the game view. */
class StageErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[slots-samurai] stage crashed', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-90 flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
        <p className="text-(length:--g-text-lg) font-bold text-(--g-fg)">The temple gates jammed.</p>
        <p className="max-w-sm text-(length:--g-text-sm) text-(--g-muted)">
          Something went wrong drawing the game. Your balance and any win already settled are safe.
        </p>
        <GameButton variant="bet" size="lg" onClick={() => this.setState({ error: null })}>
          Reload game view
        </GameButton>
      </div>
    );
  }
}

/** Fullscreen: the browser's fullscreen where available, plus a theatre layout that fills the window. */
function useFullscreen(anchor: RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    anchor.current?.closest<HTMLElement>('[data-game="slots-samurai"]')?.toggleAttribute('data-ss-theater', on);
    document.documentElement.classList.toggle('ss-theater-lock', on);
  }, [on, anchor]);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setOn(false);
    };
    const onKey = (e: KeyboardEvent) => {
      // Escape inside a dialog closes the dialog only.
      if (e.key === 'Escape' && !document.querySelector('[role="dialog"][aria-modal="true"]')) setOn(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('ss-theater-lock');
    };
  }, []);

  const toggle = useCallback(() => {
    const next = !on;
    setOn(next);
    const doc = document.documentElement;
    try {
      if (next && !document.fullscreenElement && doc.requestFullscreen) void doc.requestFullscreen().catch(() => undefined);
      if (!next && document.fullscreenElement && document.exitFullscreen) void document.exitFullscreen().catch(() => undefined);
    } catch {
      // Fullscreen API refused (iframe, iOS): the theatre layout still applies.
    }
  }, [on]);

  return { on, toggle };
}

/** Space spins (or slams the reels) unless the focus is in a field or a dialog is open. */
function useSpaceToSpin() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, button, a, [contenteditable="true"], [role="dialog"]')) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      e.preventDefault();
      useSlotsSamuraiStore.getState().spin();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

function FooterActions() {
  const [dialog, setDialog] = useState<'paytable' | 'history' | 'stats' | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const fullscreen = useFullscreen(anchor);
  const close = () => setDialog(null);
  return (
    <>
      <span ref={anchor} className="contents">
        <GameButton variant="footer-icon" size="icon" onClick={() => setDialog('paytable')} aria-label="Paytable" title="Paytable">
          <CoinIcon />
        </GameButton>
        <GameButton variant="footer-icon" size="icon" onClick={() => setDialog('history')} aria-label="Bet history" title="Bet history">
          <HistoryIcon />
        </GameButton>
        <GameButton variant="footer-icon" size="icon" onClick={() => setDialog('stats')} aria-label="Statistics" title="Statistics">
          <ChartIcon />
        </GameButton>
        <GameButton
          variant="footer-icon"
          size="icon"
          onClick={fullscreen.toggle}
          aria-pressed={fullscreen.on}
          aria-label={fullscreen.on ? 'Exit fullscreen' : 'Fullscreen'}
          title={fullscreen.on ? 'Exit fullscreen' : 'Fullscreen'}
        >
          <FullscreenIcon on={fullscreen.on} />
        </GameButton>
      </span>
      <PaytableDialog open={dialog === 'paytable'} onClose={close} />
      <GameModal open={dialog === 'history'} onClose={close} title="Bet history" size="xl">
        <SlotsSamuraiHistory />
      </GameModal>
      <GameModal open={dialog === 'stats'} onClose={close} title="Statistics" size="xl">
        <SlotsSamuraiStats />
      </GameModal>
    </>
  );
}

/** Slots Samurai frame: controls (bet, Spin) · the machine · footer, with history and stats below. */
export function SlotsSamuraiFrame() {
  useSpaceToSpin();

  return (
    <GameFrame
      gameId="slots-samurai"
      theme={SLOTS_SAMURAI_THEME}
      controls={
        <FrameControls>
          <SlotsSamuraiControls />
        </FrameControls>
      }
      stage={
        <FrameStage backdrop="none" topLeft={<SlotsSamuraiStatus />} topRight={<SlotsSamuraiRecent />} contentClassName="static px-0 py-0 frame-sm:px-0 frame-sm:py-0">
          <StageErrorBoundary>
            <SlotsSamuraiStage />
          </StageErrorBoundary>
        </FrameStage>
      }
      footer={<FrameFooter title="Slots Samurai" rules={SLOTS_SAMURAI_RULES} actions={<FooterActions />} />}
      below={
        <GameInfoTabs
          aside={<SlotsSamuraiHistorySummary />}
          tabs={[
            { id: 'history', label: 'My Bets', content: <SlotsSamuraiHistory /> },
            { id: 'stats', label: 'Stats', content: <SlotsSamuraiStats /> },
          ]}
        />
      }
    />
  );
}
