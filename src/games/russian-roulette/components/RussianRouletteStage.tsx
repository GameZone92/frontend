import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Crosshair } from 'lucide-react';
import {
  AuthPromptHost,
  GameButton,
  StageResultToast,
  StageStatus,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
  useGameBalance,
} from '../../core';
import { SCENE_RATIO } from '../art/layout';
import { SPIN_MS, useRussianRouletteStore } from '../store/russianRouletteStore';
import { canSwitch, offeredMultiplier, riskLabel, shotsLabel } from '../utils/russianRoulette';
import {
  RouletteBackdrop,
  RouletteOverlay,
  RouletteScene,
  type ScenePhase,
} from './RouletteScene';

/** Ready / your turn / Spinning / Firing / Won / Lost pill for the stage header. */
export function RussianRouletteStatus() {
  const status = useRussianRouletteStore((s) => s.status);
  const shot = useRussianRouletteStore((s) => s.shot);
  const shots = useRussianRouletteStore((s) => s.shots);
  const bullets = useRussianRouletteStore((s) => s.bullets);
  const lastResult = useRussianRouletteStore((s) => s.lastResult);
  if (status === 'spinning') {
    return (
      <StageStatus tone="info" live>
        Spinning…
      </StageStatus>
    );
  }
  if (status === 'firing') {
    return (
      <StageStatus tone="gold" live>
        Firing…
      </StageStatus>
    );
  }
  if (status === 'ready') {
    const multiplier = formatMultiplier(offeredMultiplier(bullets, shots));
    return (
      <StageStatus tone="info">
        {shot?.shooter === 'enemy' ? 'Enemy survived' : 'You survived'} · {multiplier}
      </StageStatus>
    );
  }
  if (!lastResult) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Won +${formatMoney(lastResult.amount)}</StageStatus>
  ) : (
    <StageStatus tone="loss">Lost −${formatMoney(lastResult.amount)}</StageStatus>
  );
}

/** Fire and Switch, bottom-right of the stage. */
function StageActions() {
  const isAuthed = useGameAuthed();
  const balance = useGameBalance();
  const status = useRussianRouletteStore((s) => s.status);
  const betInput = useRussianRouletteStore((s) => s.betInput);
  const bullets = useRussianRouletteStore((s) => s.bullets);
  const shots = useRussianRouletteStore((s) => s.shots);
  const fire = useRussianRouletteStore((s) => s.fire);
  const switchTurn = useRussianRouletteStore((s) => s.switchTurn);
  const pending = useRussianRouletteStore((s) => s.isSubmitting || s.isHydrating);
  const [authOpen, setAuthOpen] = useState(false);

  const idle = status === 'idle' && !pending;
  const ready = status === 'ready' && !pending;
  const canFire = ready || (idle && betInput > 0 && (!isAuthed || betInput <= balance));
  const switchable = ready && canSwitch(shots);
  // Between rounds the next one starts from a fresh cylinder.
  const risk = riskLabel(bullets, idle ? 0 : shots.length);

  return (
    // z-30: above the stage overlay layer (z-20), so the red view after a death never dims them.
    <div className="absolute bottom-2 right-2 z-30 flex w-28 flex-col gap-1.5 frame-sm:bottom-4 frame-sm:right-4 frame-sm:w-36 frame-sm:gap-2">
      <GameButton
        variant="plain"
        size="none"
        disabled={!canFire}
        onClick={() => (idle && !isAuthed ? setAuthOpen(true) : fire())}
        className="flex-col gap-0.5 rounded-(--g-radius) bg-(--g-success) py-1 text-(--g-bg) shadow-[0_4px_12px_rgba(0,0,0,0.45)] hover:brightness-105 active:scale-[0.97] disabled:opacity-60 frame-sm:py-1"
      >
        <span className="flex items-center gap-1.5 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold">
          <Crosshair className="size-4" /> Fire
        </span>
        <span className="text-(length:--g-text-2xs) font-semibold opacity-80">Risk: {risk}</span>
      </GameButton>
      <GameButton
        variant="plain"
        size="none"
        disabled={!switchable}
        onClick={switchTurn}
        title="Hand the gun to the enemy for one shot"
        className="flex-col gap-0.5 rounded-(--g-radius) bg-(--g-gold) py-1.5 text-(--g-gold-fg) shadow-[0_4px_12px_rgba(0,0,0,0.45)] hover:brightness-105 active:scale-[0.97] disabled:opacity-60 frame-sm:py-[11px]"
      >
        <span className="flex items-center gap-1.5 text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold">
          <ArrowLeftRight className="size-4" /> Switch
        </span>
        {/* <span className="text-(length:--g-text-2xs) font-semibold opacity-80">
          {switchable ? `Enemy · risk ${risk}` : ready ? 'Fire first' : ' '}
        </span> */}
      </GameButton>
      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export function RussianRouletteStage() {
  const status = useRussianRouletteStore((s) => s.status);
  const shot = useRussianRouletteStore((s) => s.shot);
  const shots = useRussianRouletteStore((s) => s.shots);
  const revealed = useRussianRouletteStore((s) => s.revealed);
  const rotation = useRussianRouletteStore((s) => s.rotation);
  const bullets = useRussianRouletteStore((s) => s.bullets);
  const setBullets = useRussianRouletteStore((s) => s.setBullets);
  const lastResult = useRussianRouletteStore((s) => s.lastResult);

  const phase: ScenePhase = status === 'idle' ? (shot ? 'settled' : 'idle') : status;
  // The shot on screen joins the cylinder's marks once the hammer has fallen (it is in `shots` once resolved).
  const marks =
    status === 'firing' && shot ? [...shots, { shooter: shot.shooter, fired: shot.fired }] : shots;

  // The scene keeps its ratio and fits the area both ways.
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setBox({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const sceneWidth = box ? Math.min(box.w, box.h * SCENE_RATIO) : undefined;

  const won = lastResult?.kind === 'win';

  return (
    <div ref={boxRef} className="relative flex min-h-[300px] w-full flex-1">
      <RouletteBackdrop />
      <div
        className="absolute bottom-0 left-1/2 w-full -translate-x-1/2"
        style={sceneWidth ? { width: sceneWidth } : undefined}
      >
        <RouletteScene
          phase={phase}
          bullets={bullets}
          marks={marks}
          revealed={revealed}
          shot={shot}
          rotation={rotation}
          spinMs={SPIN_MS}
          onPickBullets={setBullets}
          multiplier={offeredMultiplier(bullets, shots)}
        />
      </div>

      <RouletteOverlay phase={phase} shot={shot} />

      <StageActions />

      <StageResultToast
        show={status === 'idle' && !!lastResult}
        resultKey={lastResult?.id ?? 'none'}
        tone={won ? 'win' : 'loss'}
        label={won ? 'Bang, the enemy is down' : 'Bang, you were hit'}
        value={won ? `+$${formatMoney(lastResult.amount)}` : `−$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={
          lastResult
            ? won
              ? `${formatMultiplier(lastResult.multiplier)} · ${shotsLabel(lastResult.shots)}`
              : shotsLabel(lastResult.shots)
            : null
        }
      />
    </div>
  );
}
