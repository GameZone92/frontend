import { useEffect, useMemo, useState } from 'react';
import { StageResultToast, StageStatus, cn, formatMoney, formatMultiplier, type ResultTone } from '../../core';
import { STONE_WALL, WALL_GLOW } from '../assets';
import { FRUSTRATED_AFTER_MISSES, reachableOf, useBubbleShooterStore } from '../store/bubbleShooterStore';
import type { BubbleBet } from '../types';
import { MYSTERY_POPUP_MS } from '../utils/timing';
import { BubbleBoard } from './BubbleBoard';

/** Status pill, top-left of the stage. */
export function BubbleShooterStatus() {
  const phase = useBubbleShooterStore((s) => s.phase);
  const angry = useBubbleShooterStore((s) => s.angry);

  if (phase === 'jackpot') return <StageStatus tone="gold">Jackpot</StageStatus>;
  if (phase === 'entering') {
    return (
      <StageStatus tone="info" live>
        New map
      </StageStatus>
    );
  }
  if (angry) {
    return (
      <StageStatus tone="loss" live={phase !== 'idle'}>
        Angry
      </StageStatus>
    );
  }
  if (phase !== 'idle') {
    return (
      <StageStatus tone="info" live>
        Chopping
      </StageStatus>
    );
  }
  return <StageStatus>Ready</StageStatus>;
}

/**
 * The win popup, only for the special bubbles: the stage's result card (the
 * one every game uses, in its theme), in the middle of the game. The jackpot
 * in gold; a mystery reward in gold when it is big, green when it pays more
 * than the bet, plain otherwise. Plain pops and misses show none.
 */
function specialWinOf(bet: BubbleBet): { tone: ResultTone; label: string; value: string; detail: string } | null {
  if (!bet.popped) return null;
  const value = `+$${formatMoney(bet.payout)}`;
  const detail = `${formatMultiplier(bet.multiplier)} · bet $${formatMoney(bet.bet)}`;
  if (bet.kind === 'gift') return { tone: 'gold', label: 'Jackpot!', value, detail };
  if (bet.kind === 'mystery') {
    const tone = bet.multiplier >= 2 ? 'gold' : bet.outcome === 'win' ? 'win' : 'push';
    return { tone, label: 'Mystery reward', value, detail };
  }
  return null;
}

/** The bubble wall between two stone walls, with the croc climbing it. */
export function BubbleShooterStage() {
  const map = useBubbleShooterStore((s) => s.map);
  const current = useBubbleShooterStore((s) => s.current);
  const path = useBubbleShooterStore((s) => s.path);
  const phase = useBubbleShooterStore((s) => s.phase);
  const throwState = useBubbleShooterStore((s) => s.throw);
  const lastBet = useBubbleShooterStore((s) => s.lastBet);
  const angry = useBubbleShooterStore((s) => s.angry);
  const fuming = useBubbleShooterStore((s) => s.fuming);
  const fury = useBubbleShooterStore((s) => s.fury);
  const missStreak = useBubbleShooterStore((s) => s.missStreak);
  const bet = useBubbleShooterStore((s) => s.bet);

  const reachable = useMemo(() => reachableOf({ map, current, path }), [map, current, path]);
  const canPick = phase === 'idle';

  // The win popup comes as the blade lands on a mystery bubble or the gift. The jackpot's stays for
  // the whole jackpot (until the new map); a mystery reward's for MYSTERY_POPUP_MS, or until the next
  // chop starts.
  const win = lastBet ? specialWinOf(lastBet) : null;
  const [expiredWin, setExpiredWin] = useState<string | null>(null);
  const mysteryWinId = win && lastBet?.kind === 'mystery' ? lastBet.id : null;
  useEffect(() => {
    if (!mysteryWinId) return undefined;
    const timer = window.setTimeout(() => setExpiredWin(mysteryWinId), MYSTERY_POPUP_MS);
    return () => window.clearTimeout(timer);
  }, [mysteryWinId]);
  const showWin =
    !!win &&
    (lastBet?.kind === 'gift' ? phase === 'jackpot' : phase !== 'throwing' && expiredWin !== lastBet?.id);

  return (
    <>
      {/* The walls and the shaft between them run the whole height of the stage (is-stage).
          Angry: the walls glow red, fading in and out smoothly. */}
      <div className={cn('bs-scene is-stage', angry && 'is-angry')}>
        <img src={STONE_WALL.left} alt="" aria-hidden draggable={false} className="bs-wall is-left" />
        <img src={STONE_WALL.right} alt="" aria-hidden draggable={false} className="bs-wall is-right" />
        <img src={WALL_GLOW.left} alt="" aria-hidden draggable={false} className="bs-wall-glow is-left" />
        <img src={WALL_GLOW.right} alt="" aria-hidden draggable={false} className="bs-wall-glow is-right" />
        <div className="bs-well">
          <BubbleBoard
            map={map}
            current={current}
            path={path}
            reachable={reachable}
            onPick={canPick ? bet : undefined}
            throwState={throwState}
            phase={phase}
            angry={angry}
            fuming={fuming}
            fury={fury}
            frustrated={missStreak === FRUSTRATED_AFTER_MISSES}
            live
          />
        </div>
      </div>
      <StageResultToast
        placement="center"
        show={showWin}
        resultKey={lastBet?.id ?? 'none'}
        tone={win?.tone ?? 'gold'}
        label={win?.label}
        value={win?.value}
        detail={win?.detail}
      />
    </>
  );
}
