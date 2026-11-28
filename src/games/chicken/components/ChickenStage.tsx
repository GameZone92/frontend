import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatMoney, formatMultiplier, StageResultToast } from '../../core';
import { useChickenStore } from '../store/chickenStore';
import { chickenAudio } from '../hooks/useSound';
import styles from './chicken.module.css';

const VEHICLES = [
  '#f4bd3d',
  '#4f9ee8',
  '#e96358',
  '#8f68d8',
  '#45bba5',
  '#e7e9ee',
  '#ef7ea8',
  '#63a6ed',
];

export function ChickenStage() {


  const status = useChickenStore((s) => s.status);
  const lanes = useChickenStore((s) => s.lanes);
  const currentLane = useChickenStore((s) => s.currentLane);
  const totalLanes = useChickenStore((s) => s.totalLanes);
  const currentPayout = useChickenStore((s) => s.currentPayout);
  const currentMultiplier = useChickenStore((s) => s.currentMultiplier);
  const nextMultiplier = useChickenStore((s) => s.nextMultiplier);
  const lastResult = useChickenStore((s) => s.lastResult);
  const hopForward = useChickenStore((s) => s.hopForward);
  const isSubmitting = useChickenStore((s) => s.isSubmitting);

  const [vehicleColors] = useState(() =>
    Array.from({ length: 64 }, (_, index) => VEHICLES[index % VEHICLES.length]),
  );
  const [sportsCars] = useState(() =>
    Array.from({ length: 64 }, (_, index) => index % 5 === 3),
  );
  // Stopped vehicles behind barricades
  const [barrierVehicles, setBarrierVehicles] = useState<Record<number, number>>({});
  // false = exiting downwards off screen, true = fully exited off screen (lane empty)
  const [exitedLanes, setExitedLanes] = useState<Record<number, boolean>>({});
  const [crashVehicle, setCrashVehicle] = useState<{ lane: number; top: number } | null>(null);
  const [accidentLane, setAccidentLane] = useState<number | null>(null);
  const [isCrashImpacted, setIsCrashImpacted] = useState<boolean>(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const chickenRef = useRef<HTMLDivElement>(null);
  const prevLaneRef = useRef<number>(-1);
  const prevBustedRef = useRef<boolean>(false);
  const [isEntering, setIsEntering] = useState<boolean>(() => currentLane < 0);
  const [isAtFinish, setIsAtFinish] = useState<boolean>(false);
  const wasOnRoadRef = useRef<boolean>(false);
  const prevStatusRef = useRef<string>(status);

  // Initial load: chicken enters with jump from left once
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsEntering(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Track if chicken moved onto the road
  useEffect(() => {
    if (currentLane >= 0) {
      wasOnRoadRef.current = true;
      chickenAudio.playJump();
    }
  }, [currentLane]);

  // When starting a new game (status becomes 'playing' and currentLane === -1):
  // ONLY animate from the left if the chicken was out on the road (after cashout or bust)!
  // If the chicken is already present on the sidewalk, do NOT animate again!
  useEffect(() => {
    prevStatusRef.current = status;

    if (status === 'playing' && currentLane === -1 && wasOnRoadRef.current) {
      wasOnRoadRef.current = false;
      setIsEntering(true);
      const timer = setTimeout(() => {
        setIsEntering(false);
      }, 600);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [status, currentLane]);
  const barrierVehiclesRef = useRef<Record<number, number>>({});
  barrierVehiclesRef.current = barrierVehicles;
  const exitedLanesRef = useRef<Record<number, boolean>>({});
  exitedLanesRef.current = exitedLanes;

  const isPlaying = status === 'playing';
  const isBusted = status === 'busted';
  const isCashedOut = status === 'cashed_out';
  const activeLanesCount = lanes.length > 0 ? lanes.length : totalLanes;


  // When a lane is cleared:
  // 1. If car is approaching from above (or on last lane win): smoothly stop behind the barrier
  // 2. If car is already at/past barrier or in middle of road: let it continue downwards off-screen
  //    Never pull it backwards up! Once it exits, the lane stays clear behind the barrier.
  const evaluateSafeLaneVehicle = useCallback((laneIndex: number) => {
    const totalLanesCount = lanes.length > 0 ? lanes.length : totalLanes;
    const isLastLane = laneIndex >= totalLanesCount - 1;
    const storeState = useChickenStore.getState();
    const isLastLaneWin =
      isLastLane && (storeState.status === 'cashed_out' || isCashedOut);

    if (
      barrierVehiclesRef.current[laneIndex] !== undefined ||
      (!isLastLaneWin && exitedLanesRef.current[laneIndex] !== undefined)
    ) {
      return;
    }

    if (isLastLaneWin) {
      setExitedLanes((cur) => {
        if (cur[laneIndex] === undefined) return cur;
        const next = { ...cur };
        delete next[laneIndex];
        return next;
      });
    }

    const lane = boardRef.current?.querySelector<HTMLElement>(
      `[data-road-lane="${laneIndex}"]`,
    );
    const vehicle = lane?.querySelector<HTMLElement>(
      `[data-vehicle-lane="${laneIndex}"]`,
    );
    if (!lane || !vehicle) {
      if (isLastLaneWin) {
        const laneRect = lane?.getBoundingClientRect();
        const laneHeight = laneRect?.height || 560;
        const isMobile = window.matchMedia('(max-width: 639px)').matches;
        const isTablet = window.matchMedia('(max-width: 1023px)').matches;
        const barrierOffset = isMobile ? 56 : isTablet ? 80 : 94;
        const barrierTop = laneHeight * 0.55 - barrierOffset;
        const vHeight = sportsCars[laneIndex] ? (isMobile ? 130 : 178) : isMobile ? 104 : 132;
        const contactTop = barrierTop - vHeight - (sportsCars[laneIndex] ? 2 : 5);
        setBarrierVehicles((current) => ({
          ...current,
          [laneIndex]: contactTop,
        }));
      } else {
        setExitedLanes((current) => ({
          ...current,
          [laneIndex]: true,
        }));
      }
      return;
    }

    const laneRect = lane.getBoundingClientRect();
    const laneHeight = laneRect.height || 560;
    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    const isTablet = window.matchMedia('(max-width: 1023px)').matches;
    const barrierOffset = isMobile ? 56 : isTablet ? 80 : 94;
    const barrierTop = laneHeight * 0.55 - barrierOffset;
    const vehicleRect = vehicle.getBoundingClientRect();
    const vHeight =
      vehicleRect.height ||
      (sportsCars[laneIndex] ? (isMobile ? 130 : 178) : isMobile ? 104 : 132);
    const isSports = sportsCars[laneIndex];
    const contactTop = barrierTop - vHeight - (isSports ? 2 : 5);

    const currentTop = vehicleRect.top - laneRect.top;

    // Normal safe lanes: car only stops if strictly above the barrier contact line
    // Final lane win: ALWAYS stop behind the barrier!
    const isApproachingFromAbove = currentTop < contactTop - 12;

    if (isApproachingFromAbove) {
      const startTop = Math.max(-vHeight - 10, currentTop);
      setBarrierVehicles((current) => ({
        ...current,
        [laneIndex]: startTop,
      }));

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setBarrierVehicles((current) => ({
            ...current,
            [laneIndex]: contactTop,
          }));
          chickenAudio.playHonk();
        });
      });
    } else if (isLastLaneWin) {
      // Final lane win, but current vehicle was already near or past the barrier:
      // Let current vehicle exit downwards, and bring a vehicle from the top to stop behind the barrier!
      const remainingDist = Math.max(0, laneHeight - currentTop);
      const exitDelay = Math.max(120, Math.min(450, Math.round(remainingDist / 0.55)));

      setTimeout(() => {
        if (useChickenStore.getState().currentLane < 0) return;
        setBarrierVehicles((current) => ({
          ...current,
          [laneIndex]: -vHeight - 10,
        }));

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setBarrierVehicles((current) => ({
              ...current,
              [laneIndex]: contactTop,
            }));
            chickenAudio.playHonk();
          });
        });
      }, exitDelay);
    } else {
      // Car is at barrier, in middle of road, or near bottom:
      // Let it continue driving down off-screen without any backward animation.
      if (currentTop >= laneHeight - 20) {
        setExitedLanes((current) => ({
          ...current,
          [laneIndex]: true,
        }));
      } else {
        setExitedLanes((current) => ({
          ...current,
          [laneIndex]: false,
        }));
        // Fallback safety timeout: clean up when car has exited
        setTimeout(() => {
          setExitedLanes((current) => ({
            ...current,
            [laneIndex]: true,
          }));
        }, 1800);
      }
    }
  }, [sportsCars, lanes.length, totalLanes, isCashedOut, status]);

  // Track lane progressions and handle barrier stops / exits (skip hazard lanes so car hits chicken)
  useLayoutEffect(() => {
    if ((isPlaying || isCashedOut) && currentLane >= 0 && currentLane > prevLaneRef.current) {
      const isRehydration = prevLaneRef.current === -1 && currentLane > 0;
      for (let i = Math.max(0, prevLaneRef.current + 1); i <= currentLane; i++) {
        if (!lanes[i]?.isHazard) {
          if (isRehydration && i < currentLane) {
            // Already cleared lanes on refresh: mark as exited so vehicles don't linger
            setExitedLanes((cur) => ({ ...cur, [i]: true }));
          } else {
            evaluateSafeLaneVehicle(i);
          }
        }
      }
    }
    prevLaneRef.current = currentLane;
  }, [currentLane, isPlaying, isCashedOut, evaluateSafeLaneVehicle, lanes]);

  // Handle Game End accident lane, crash animation & reset (runs once on bust)
  useEffect(() => {
    if (isBusted && !prevBustedRef.current) {
      prevBustedRef.current = true;
      const targetAccidentLane = currentLane;
      setAccidentLane(targetAccidentLane);
      setIsCrashImpacted(true);
      chickenAudio.playHit();

      const lane = boardRef.current?.querySelector<HTMLElement>(
        `[data-road-lane="${targetAccidentLane}"]`,
      );
      const vehicle = lane?.querySelector<HTMLElement>(
        `[data-vehicle-lane="${targetAccidentLane}"]`,
      );
      const laneRect = lane?.getBoundingClientRect();
      const laneHeight = laneRect?.height || 560;
      const isMobile = window.matchMedia('(max-width: 639px)').matches;
      const isTablet = window.matchMedia('(max-width: 1023px)').matches;
      const vHeight =
        vehicle?.getBoundingClientRect().height ||
        (sportsCars[targetAccidentLane] ? (isMobile ? 130 : 178) : isMobile ? 100 : 132);
      const chickenCenter = laneHeight * 0.55;
      const overlap = isMobile ? 14 : isTablet ? 18 : 22;
      const crashTop = chickenCenter - vHeight + overlap;

      let currentTop = -1;
      if (vehicle && laneRect) {
        currentTop = vehicle.getBoundingClientRect().top - laneRect.top;
      }

      // Check if vehicle is already approaching from above (strictly above crash zone)
      const isApproachingFromAbove = currentTop >= 0 && currentTop < crashTop - 30;

      if (isApproachingFromAbove) {
        // Car is already above the chicken: animate it directly into the collision
        setCrashVehicle({ lane: targetAccidentLane, top: currentTop });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setCrashVehicle({ lane: targetAccidentLane, top: crashTop });
            setTimeout(() => {
              if (useChickenStore.getState().status !== 'busted') return;
              setIsCrashImpacted(true);
              chickenAudio.playHit();
            }, 140);
          });
        });
      } else {
        // Car is already passing or has passed the chicken:
        // 1. "pehle wo pass ho jaye": let current car continue downwards off-screen
        const remainingDist = currentTop >= 0 ? Math.max(0, laneHeight - currentTop) : 0;
        const exitDelay = currentTop >= 0
          ? Math.max(100, Math.min(300, Math.round(remainingDist / 0.7)))
          : 0;

        setTimeout(() => {
          if (useChickenStore.getState().status !== 'busted') return;
          // 2. "dusri upar se jaldi se aa jaye": bring next car from the top to smash the chicken
          setCrashVehicle({ lane: targetAccidentLane, top: -vHeight - 20 });

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setCrashVehicle({ lane: targetAccidentLane, top: crashTop });
              setTimeout(() => {
                if (useChickenStore.getState().status !== 'busted') return;
                setIsCrashImpacted(true);
                chickenAudio.playHit();
              }, 160);
            });
          });
        }, exitDelay);
      }
    } else if (!isBusted) {
      prevBustedRef.current = false;
      if (status === 'idle' || (status === 'playing' && currentLane === -1)) {
        setAccidentLane(null);
        setCrashVehicle(null);
        setIsCrashImpacted(false);
        setBarrierVehicles({});
        setExitedLanes({});
        prevLaneRef.current = -1;
      }
    }
  }, [isBusted, status, currentLane, sportsCars]);

  // Camera tracking: follow chicken smoothly forward, snap to start on reset
  useEffect(() => {
    if (currentLane === -1) {
      if (boardRef.current) {
        boardRef.current.style.scrollBehavior = 'auto';
        boardRef.current.scrollLeft = 0;
      }
      return;
    }
    if (boardRef.current) {
      const isMobile = window.innerWidth < 640;
      const laneW = isMobile ? 95 : 150;
      const startW = isMobile ? 100 : 170;
      const chickenCenter = startW + (currentLane + 1) * laneW;
      const targetScroll = Math.max(0, chickenCenter - boardRef.current.clientWidth / 2);
      boardRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth',
      });
      return;
    }

  }, [currentLane, status]);

  // Target lane index for chicken css variable:
  // -1 (sidewalk) -> 0
  // >= 0 -> currentLane + 1
  const chickenLaneProp = currentLane < 0 ? 0 : currentLane + 1;

  // Jump off the road onto the FINISH sidewalk when all lanes are cleared
  useEffect(() => {
    if (
      (status === 'cashed_out' || isCashedOut) &&
      currentLane >= activeLanesCount - 1 &&
      currentLane >= 0
    ) {
      const timer = setTimeout(() => {
        setIsAtFinish(true);
        chickenAudio.playJump();
      }, 350);
      return () => clearTimeout(timer);
    }
    setIsAtFinish(false);
    return undefined;
  }, [status, isCashedOut, currentLane, activeLanesCount]);

  useEffect(() => {
    if (isCashedOut) {
      chickenAudio.playWin();
    }
  }, [isCashedOut]);

  // When finish line is reached, scroll smoothly to the finish line
  useEffect(() => {
    if (isAtFinish && boardRef.current) {
      boardRef.current.scrollTo({
        left: boardRef.current.scrollWidth,
        behavior: 'smooth',
      });
      return;
    }

  }, [isAtFinish]);

  // Ensure the last lane vehicle stops behind the barrier on win
  useEffect(() => {
    if (
      (status === 'cashed_out' || isCashedOut) &&
      currentLane >= activeLanesCount - 1 &&
      currentLane >= 0
    ) {
      const lastLaneIdx = activeLanesCount - 1;
      if (barrierVehicles[lastLaneIdx] === undefined) {
        evaluateSafeLaneVehicle(lastLaneIdx);
      }
    }
  }, [status, isCashedOut, currentLane, activeLanesCount, barrierVehicles, evaluateSafeLaneVehicle]);

  // Status badge message
  const statusMessage = isCrashImpacted && isBusted
    ? `Vehicle collision! Busted on Lane #${(accidentLane ?? currentLane) + 1}`
    : isCashedOut
      ? `Won +$${formatMoney(lastResult?.amount ?? currentPayout)} (${formatMultiplier(lastResult?.multiplier ?? currentMultiplier)})`
      : isPlaying
        ? currentLane >= 0
          ? `Lane ${currentLane + 1} Cleared · Next: ${formatMultiplier(nextMultiplier)}`
          : 'Step onto Lane 1'
        : 'Choose bet and start crossing';

  const statusLaneIdx = isBusted
    ? (accidentLane ?? currentLane) + 1
    : isCashedOut
      ? currentLane + 1
      : isPlaying
        ? Math.max(1, currentLane + 1)
        : 1;

  return (
    <div
      ref={boardRef}
      className={styles.board}
      data-status={isCrashImpacted && isBusted ? 'lost' : isCashedOut ? 'won' : status}
    >
      {/* Standard Stage Result Toast for Win / Loss matching all other games */}
      <StageResultToast
        show={isCashedOut && !!lastResult}
        resultKey={`chicken-win-${lastResult?.amount}-${lastResult?.multiplier}`}
        tone="win"
        label={lastResult?.lanesCleared === activeLanesCount ? '👑 ALL LANES CLEARED' : 'Cashed Out'}
        value={`+$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={formatMultiplier(lastResult?.multiplier ?? 1)}
      />

      <StageResultToast
        show={isCrashImpacted && isBusted && !!lastResult}
        resultKey={`chicken-loss-${lastResult?.amount}-${currentLane}`}
        tone="loss"
        label="Busted!"
        value={`−$${formatMoney(lastResult?.amount ?? 0)}`}
        detail="0.00x"
      />

      <div
        className={styles.boardTrack}
        style={{ '--total-lanes': activeLanesCount } as React.CSSProperties}
      >
        {/* Starting Sidewalk */}
        <div className={styles.sidewalk} />

        {/* Road & Multipliers */}
        <div className={styles.road}>
          {lanes.map((lane, index) => {
            const isCleared =
              !lane.isHazard &&
              ((index <= currentLane && (isPlaying || isCashedOut)) ||
                (index < currentLane && isBusted));
            const isCashoutLane = isCashedOut && index === currentLane;
            const isTarget = index === currentLane + 1 && isPlaying;
            const isCurrent = isTarget;
            const isCrashed = isCrashImpacted && index === (accidentLane ?? currentLane);
            const isBarrierActive = isCleared;

            const isStopped =
              isBarrierActive && barrierVehicles[index] !== undefined;
            const barrierVehicleTop = barrierVehicles[index];
            const isExited = exitedLanes[index] === true;
            const isExiting = isBarrierActive && exitedLanes[index] === false;
            const isEvaluating = isBarrierActive && !isStopped && exitedLanes[index] === undefined;
            const isCrashedVehicle = isBusted && (index === (accidentLane ?? currentLane));
            const crashTopPos = crashVehicle?.lane === index ? crashVehicle.top : undefined;

            // Render vehicle unless it has completely exited off screen
            const shouldRenderVehicle =
              !isExited &&
              (isCrashedVehicle || isStopped || !isCleared || isExiting || isEvaluating);

            return (
              <div
                key={index}
                data-road-lane={index}
                onClick={() => {
                  if (isTarget && !isSubmitting) void hopForward();
                }}
                className={`${styles.lane} ${isCleared ? styles.cleared : ''} ${isCurrent ? styles.current : ''} ${isTarget ? styles.targetLane : ''} ${isCrashed ? styles.crashed : ''} ${isCashoutLane ? styles.cashoutLane : ''}`}
              >
                <div className={styles.laneLine} />

                {/* Yellow & Black Striped Barrier */}
                {isBarrierActive && (
                  <div className={styles.barrier}>
                    <i />
                    <i />
                  </div>
                )}

                {/* Road Skid Marks on Crashed Lane */}
                {isCrashed && (
                  <div className={styles.skidMarks} aria-hidden="true" />
                )}

                {/* Crash Impact Smoke Puff */}
                {isCrashed && (
                  <div className={styles.crashSmoke} aria-hidden="true" />
                )}

                {/* Coin Manhole Disc with animated color fill effect */}
                <div className={styles.coin}>
                  <span className={styles.coinFillEffect} aria-hidden="true" />
                </div>

                {/* Multiplier Badge */}
                <span className={styles.multiplier}>
                  {isCashoutLane && (lastResult?.amount ?? currentPayout) > 0 ? (
                    <span className={styles.cashoutBadgeContent}>
                      <span className={styles.cashoutWinAmount}>
                        +${formatMoney(lastResult?.amount ?? currentPayout)}
                      </span>
                      <small className={styles.cashoutMultSub}>
                        {formatMultiplier(lane.multiplier)}
                      </small>
                    </span>
                  ) : (
                    formatMultiplier(lane.multiplier)
                  )}
                </span>

                {/* Animated, Stopped, Exiting, or Crashed Vehicle */}
                {shouldRenderVehicle && (
                  <span
                    data-vehicle-lane={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      chickenAudio.playHonk();
                    }}
                    onAnimationIteration={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (isExiting) {
                        setExitedLanes((cur) => ({
                          ...cur,
                          [index]: true,
                        }));
                        return;
                      }
                      if (!isStopped && !isCrashedVehicle) {
                        // Loop cleanly on GPU without React re-render
                      }
                    }}
                    className={`
                      ${styles.vehicle}
                      ${sportsCars[index] ? styles.sportsCar : ''}
                      ${isStopped ? styles.barrierContactVehicle : ''}
                      ${isCrashedVehicle ? styles.crashedVehicle : ''}
                    `}
                    style={
                      {
                        '--delay': `${-(index * 0.47)}s`,
                        '--speed': `${1.35 + (index % 3) * 0.22}s`,
                        '--vehicle-color': vehicleColors[index] ?? VEHICLES[index % VEHICLES.length],
                        ...(isStopped && barrierVehicleTop !== undefined
                          ? {
                            top: `${barrierVehicleTop}px`,
                            ...(barrierVehicleTop < 0 ? { transition: 'none' } : {}),
                          }
                          : {}),
                        ...(isCrashedVehicle && crashTopPos !== undefined
                          ? {
                            top: `${crashTopPos}px`,
                            ...(crashTopPos < 0 ? { transition: 'none' } : {}),
                          }
                          : {}),
                      } as React.CSSProperties
                    }
                  >
                    <i className={styles.windshield} />
                    <i className={styles.hood} />
                    <b className={styles.headlights} />
                    {isCrashedVehicle && <span className={styles.hazardBlinkers} />}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Finish Line */}
        <div className={`${styles.finish} ${isAtFinish ? styles.finishCelebration : ''}`}>
          <span>{isAtFinish ? '★ WIN ★' : 'FINISH'}</span>
        </div>

        {/* Celebratory Confetti on All Lanes Cleared */}
        {isAtFinish && (
          <div className={styles.finishConfettiContainer} aria-hidden="true">
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={i}
                className={styles.confettiParticle}
                style={
                  {
                    '--particle-x': `${((i % 7) - 3) * 22}px`,
                    '--particle-delay': `${(i % 6) * 0.18}s`,
                    '--particle-color': [
                      '#ffd700',
                      '#10b981',
                      '#f43f5e',
                      '#38bdf8',
                      '#fbbf24',
                      '#a855f7',
                    ][i % 6],
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
        <div style={{ display: 'none' }}>
        </div>

        {/* The Chicken Character */}
        <div
          key="chicken-character"
          data-chicken
          ref={chickenRef}
          className={`${styles.chicken} ${isEntering ? styles.chickenEntering : ''} ${isAtFinish ? styles.chickenFinished : ''} ${isCashedOut ? styles.chickenCashedOut : ''} ${isBusted ? styles.chickenBusted : ''}`}
          style={{ '--lane': Math.min(chickenLaneProp, activeLanesCount + 1) } as React.CSSProperties}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) {
              setIsEntering(false);
            }
          }}
        >
          {isCrashImpacted && isBusted ? (
            <span className={styles.injuredChickenSprite} aria-label="Injured Chicken" title="Injured Chicken">
              <svg viewBox="0 0 88 72" width="72" height="62" style={{ width: 72, height: 62 }}>
                {/* 3 Cute Dazed Stars hovering neatly over head */}
                <path
                  className={styles.dizzyStar1}
                  d="M56 4l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"
                  fill="#facc15"
                  stroke="#ca8a04"
                  strokeWidth="0.4"
                />
                <path
                  className={styles.dizzyStar2}
                  d="M66 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"
                  fill="#fde047"
                  stroke="#eab308"
                  strokeWidth="0.4"
                />
                <path
                  className={styles.dizzyStar3}
                  d="M75 5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"
                  fill="#fbbf24"
                  stroke="#d97706"
                  strokeWidth="0.4"
                />

                {/* Flying Fear / Panic sweat drops */}
                <path d="M50 8 C48 5 50 3 52 5 C53 7 51 9 50 8 Z" fill="#38bdf8" />
                <path d="M84 10 C86 7 88 8 87 11 C86 13 83 12 84 10 Z" fill="#38bdf8" />

                {/* Chicken Tail Feathers - Flared in Shock */}
                <path
                  className={styles.chickenTail}
                  d="M27 46C11 47 4 39 7 30c7 5 13 4 17-2-10-2-13-9-9-16 8 7 16 8 23 4Z"
                />

                {/* Chicken Body */}
                <path
                  className={styles.chickenBody}
                  d="M27 23c11-11 34-9 45 3 8 9 6 27-4 34-12 9-39 7-48-5-6-8-2-23 7-32Z"
                />

                {/* Left Leg kicking in shock */}
                <path
                  className={styles.chickenLeg}
                  d="M37 60v8m-5 1h10"
                />

                {/* Right Leg in White Medical Plaster Cast */}
                <g>
                  <rect x="53" y="57" width="12" height="12" rx="2.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                  <rect x="57.5" y="59.5" width="3" height="6" rx="0.5" fill="#38bdf8" />
                  <rect x="56" y="61" width="6" height="3" rx="0.5" fill="#38bdf8" />
                  <path d="M56 70v3m3-3v3m3-3v3" stroke="#e99b08" strokeWidth="1.6" strokeLinecap="round" />
                </g>

                {/* Flapping Panicked Wing thrown back */}
                <path
                  className={styles.chickenWing}
                  d="M22 35c6-9 22-8 29 1-4 13-17 19-28 12-5-3-5-8-1-13Z"
                />

                {/* Bandage cross patch on wing */}
                <rect x="36" y="40" width="8" height="3.5" rx="1" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" transform="rotate(-15 36 40)" />
                <rect x="38.5" y="38" width="3.5" height="8" rx="1" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.5" transform="rotate(-15 38.5 38)" />

                {/* Chicken Head */}
                <path
                  className={styles.chickenHead}
                  d="M57 9c12-1 22 8 21 21-1 9-8 15-18 14-11-1-17-9-15-19 1-8 5-13 12-16Z"
                />

                {/* Red Comb trembling in shock */}
                <path
                  className={styles.chickenComb}
                  d="M54 11c-3-5 0-10 5-8 2-4 8-3 8 2 5-2 8 4 4 8Z"
                />

                {/* Head Bandage wrapped across forehead with knot */}
                <path
                  d="M55 14 C61 11 69 12 75 17 L73 21 C67 16 59 15 54 18 Z"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="0.9"
                />
                <circle cx="60" cy="12.5" r="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" />
                <path d="M60 12 c-2-3 2-5 4-3 c-1 1-2 2-4 3z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.6" />

                {/* Drooping Wattle vibrating */}
                <path
                  className={styles.chickenWattle}
                  d="M68 40c5 2 5 9 0 12-5-2-7-8-3-12Z"
                />

                {/* FEAR & SCREAMING MOUTH CAVITY (Wide Open Gasps as in Chicken Road reference) */}
                <ellipse cx="77" cy="27" rx="5" ry="4.5" fill="#881337" />

                {/* Upper Beak wide open */}
                <path fill="#ffc21c" stroke="#e99b08" strokeWidth="1.5" strokeLinejoin="round" d="M74 23 l13 -4 -7 8 Z" />

                {/* Lower Beak dropped in shock */}
                <path fill="#ffc21c" stroke="#e99b08" strokeWidth="1.5" strokeLinejoin="round" d="M73 29 l10 7 -7 -1 Z" />

                {/* Screaming Pink Tongue hanging out */}
                <path d="M74 27 Q80 25 81 30 Q78 33 75 29" fill="#f43f5e" stroke="#e11d48" strokeWidth="0.8" />

                {/* BIG CRAZY BULGING FEAR EYES (Wide & expressive like the Chicken Road reference) */}
                {/* Left Big Eye */}
                <ellipse cx="61" cy="18" rx="6.5" ry="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
                <circle cx="62" cy="19" r="2.2" fill="#0f172a" />
                <circle cx="63" cy="18" r="0.7" fill="#ffffff" />
                <path d="M57 15l2 2" stroke="#ef4444" strokeWidth="0.6" strokeLinecap="round" />

                {/* Right Big Bulging Eye in panic shock */}
                <ellipse cx="71" cy="18.5" rx="7.5" ry="8.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
                <circle cx="72" cy="19.5" r="2.4" fill="#0f172a" />
                <circle cx="73" cy="18.5" r="0.8" fill="#ffffff" />
                <path d="M76 16l-2 2" stroke="#ef4444" strokeWidth="0.6" strokeLinecap="round" />
              </svg>
            </span>
          ) : (
            <span className={styles.chickenSprite} aria-hidden="true">
              <svg viewBox="0 0 88 72" width="72" height="62" style={{ width: 72, height: 62 }}>
                <path
                  className={styles.chickenTail}
                  d="M27 46C11 47 4 39 7 30c7 5 13 4 17-2-10-2-13-9-9-16 8 7 16 8 23 4Z"
                />

                <path
                  className={styles.chickenBody}
                  d="M27 23c11-11 34-9 45 3 8 9 6 27-4 34-12 9-39 7-48-5-6-8-2-23 7-32Z"
                />

                <path
                  className={styles.chickenWing}
                  d="M25 38c8-8 24-7 31 2-4 13-18 18-29 11-5-3-6-9-2-13Z"
                />

                <path
                  className={styles.chickenHead}
                  d="M57 9c12-1 22 8 21 21-1 9-8 15-18 14-11-1-17-9-15-19 1-8 5-13 12-16Z"
                />

                <path
                  className={styles.chickenComb}
                  d="M54 11c-3-5 0-10 5-8 2-4 8-3 8 2 5-2 8 4 4 8Z"
                />

                <path className={styles.chickenBeak} d="m76 24 11 6-11 5Z" />
                <path
                  className={styles.chickenWattle}
                  d="M68 39c5 2 5 9 0 12-5-2-7-8-3-12Z"
                />

                <circle className={styles.chickenEye} cx="67" cy="21" r="3.4" />
                <circle className={styles.chickenEyeShine} cx="68" cy="20" r="1" />

                <path
                  className={styles.chickenLeg}
                  d="M39 61v7m-6 1h12M59 61v7m-6 1h12"
                />
              </svg>
            </span>
          )}
        </div>

        {/* Dynamic Status Pill Following Current Progress */}

        <div
          className={styles.status}
          style={
            {
              display: isCashedOut ? 'none' : undefined,
              '--status-lane-idx': statusLaneIdx,
            } as React.CSSProperties
          }
        >
          <span className={styles.statusDot} />
          {statusMessage}
        </div>
      </div>
    </div>
  );
}
