import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  RecentResults,
  StageResultToast,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
  useIsDemoSession,
  type GameTagTone,
} from '../../core';
import { useStellarRushStore } from '../store/stellarRushStore';
import { getPlanetsList, DIFFICULTY_CONFIGS } from '../utils/stellarRush';
import { CocoRocket } from './CocoRocket';
import { BrokenRocketCoco } from './BrokenRocketCoco';
import { SmashAsteroid } from './SmashAsteroid';
import { PlanetNode } from './PlanetNode';
import '../skin.css';

function FallingMeteor({
  className,
  size = 46,
}: {
  className: string;
  size?: number;
}) {
  return (
    <div
      className={`absolute pointer-events-none z-10 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        {/* Speed streak tail lines pointing backward */}
        <line
          x1="50"
          y1="50"
          x2="10"
          y2="-20"
          stroke="#94a3b8"
          strokeWidth="3"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
        <line
          x1="65"
          y1="40"
          x2="35"
          y2="-30"
          stroke="#cbd5e1"
          strokeWidth="2.5"
          strokeOpacity="0.5"
          strokeLinecap="round"
        />
        <line
          x1="40"
          y1="65"
          x2="0"
          y2="0"
          stroke="#64748b"
          strokeWidth="2"
          strokeOpacity="0.3"
          strokeLinecap="round"
        />

        {/* Meteor Body */}
        <defs>
          <radialGradient id="meteorGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="45%" stopColor="#94a3b8" />
            <stop offset="85%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </radialGradient>
        </defs>

        {/* Cratered Asteroid Rock */}
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="url(#meteorGrad)"
          stroke="#475569"
          strokeWidth="1.5"
        />
        {/* Crater pits */}
        <circle cx="42" cy="40" r="7" fill="#475569" opacity="0.4" />
        <circle cx="62" cy="52" r="5" fill="#475569" opacity="0.45" />
        <circle cx="44" cy="64" r="4.5" fill="#334155" opacity="0.35" />
        <circle cx="32" cy="52" r="3" fill="#475569" opacity="0.3" />
      </svg>
    </div>
  );
}

export function StellarRushStage() {
  const status = useStellarRushStore((s) => s.status);
  const currentStep = useStellarRushStore((s) => s.currentStep);
  const currentMultiplier = useStellarRushStore((s) => s.currentMultiplier);
  const nextMultiplier = useStellarRushStore((s) => s.nextMultiplier);
  const difficulty = useStellarRushStore((s) => s.difficulty);
  const isTravelling = useStellarRushStore((s) => s.isTravelling);
  const bet = useStellarRushStore((s) => s.bet);
  const lastResult = useStellarRushStore((s) => s.lastResult);

  const planets = getPlanetsList(difficulty);
  const currentPayout = Math.round(bet * currentMultiplier * 100) / 100;

  // Track viewport container scroll
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll track to keep Coco / active target centered in view all the way to the end
  useEffect(() => {
    const scrollToTarget = () => {
      const container = scrollRef.current;
      if (!container) return;

      const maxPlanets = planets.length;
      const isAtDestination =
        currentStep > maxPlanets ||
        (status === 'cashed_out' && currentStep >= maxPlanets);

      // 1. Destination base at track end - scroll fully to the right edge so it sits flush
      if (isAtDestination) {
        container.scrollTo({
          left: container.scrollWidth,
          behavior: 'smooth',
        });
        return;
      }

      // 2. Initial state on launch stand (step 0)
      if (currentStep === 0 && !isTravelling) {
        container.scrollTo({
          left: 0,
          behavior: 'smooth',
        });
        return;
      }

      // 3. Center the active / target planet
      const focusStep =
        isTravelling && currentStep < maxPlanets
          ? currentStep + 1
          : Math.max(1, currentStep);

      const planetEl = container.querySelector<HTMLElement>(`#stellar-planet-${focusStep}`);
      if (planetEl) {
        const containerRect = container.getBoundingClientRect();
        const planetRect = planetEl.getBoundingClientRect();
        const planetCenterInContent =
          planetRect.left - containerRect.left + container.scrollLeft + planetRect.width / 2;

        // Exactly center this planet in the viewport so both passed planets on left and next planets on right are clearly visible!
        const targetX = planetCenterInContent - container.clientWidth / 2;
        container.scrollTo({
          left: Math.max(0, targetX),
          behavior: 'smooth',
        });
        return;
      }

      // Fallback calculation if DOM is still rendering
      const approxCenter = 208 + (focusStep - 0.5) * 162;
      const fallbackTarget = approxCenter - container.clientWidth / 2;
      container.scrollTo({
        left: Math.max(0, fallbackTarget),
        behavior: 'smooth',
      });
    };

    // Scroll immediately
    scrollToTarget();

    // Re-check shortly after DOM update / animation tick to ensure pixel-perfect center
    const timer = setTimeout(scrollToTarget, 50);

    window.addEventListener('resize', scrollToTarget);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', scrollToTarget);
    };
  }, [currentStep, isTravelling, status, planets.length]);

  const isBusted = status === 'crashed';
  const isWon = status === 'cashed_out';
  const isTotalWin =
    currentStep > planets.length ||
    (status === 'cashed_out' && currentStep >= planets.length);

  return (
    <div
      className={`relative w-full h-[360px] sm:h-[440px] flex flex-col items-center justify-between overflow-hidden select-none rounded-2xl bg-[#1e2121] border border-white/5 shadow-inner ${
        isBusted ? 'g-stellar-shake' : ''
      }`}
      style={{ backgroundColor: '#1e2121' }}
    >
      {/* 1. Starfield Background with Twinkling Stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">

        {/* Twinkling Stars */}
        {[
          { x: 12, y: 18, size: 2 },
          { x: 28, y: 42, size: 1.5 },
          { x: 45, y: 12, size: 2.5 },
          { x: 62, y: 28, size: 1.5 },
          { x: 74, y: 15, size: 2 },
          { x: 88, y: 38, size: 2.5 },
          { x: 92, y: 72, size: 1.5 },
          { x: 18, y: 78, size: 2 },
          { x: 38, y: 84, size: 1.5 },
          { x: 65, y: 88, size: 2 },
          { x: 82, y: 92, size: 2 },
        ].map((star, idx) => (
          <div
            key={idx}
            className="absolute rounded-full bg-white g-stellar-star"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              animationDelay: `${idx * 0.3}s`,
            }}
          />
        ))}

        {/* 2. Continuous Falling Asteroids (Matching user screenshot) */}
        <div className="absolute top-0 left-[20%]">
          <FallingMeteor
            className={isTravelling ? 'g-stellar-meteor-fast-1' : 'g-stellar-meteor-1'}
            size={44}
          />
        </div>
        <div className="absolute top-0 left-[54%]">
          <FallingMeteor
            className={isTravelling ? 'g-stellar-meteor-fast-2' : 'g-stellar-meteor-2'}
            size={34}
          />
        </div>
        <div className="absolute top-0 left-[82%]">
          <FallingMeteor
            className={isTravelling ? 'g-stellar-meteor-fast-3' : 'g-stellar-meteor-3'}
            size={40}
          />
        </div>
      </div>

      {/* 3. Top Banner: Same background and border style as READY badge */}
      <div className="relative z-20 w-full pt-3 px-4 flex justify-center">
        <div className="px-4 py-1.5 rounded-full border border-(--g-border) bg-(--g-bg)/70 backdrop-blur text-xs sm:text-sm font-medium tracking-wide">
          {status === 'idle' && (
            <span className="text-(--g-fg)/70">Game result will be displayed</span>
          )}
          {status === 'launching' && (
            <span className="text-cyan-400 font-bold animate-pulse">
              🚀 Launching from Spaceport to Planet 1...
            </span>
          )}
          {status === 'travelling' && currentStep > planets.length && (
            <span className="text-emerald-400 font-bold animate-pulse">
              🏆 Voyage Completed · Docking at Destination Base...
            </span>
          )}
          {status === 'travelling' && currentStep <= planets.length && (
            <span className="text-cyan-400 font-bold animate-pulse">
              ⚡ Boosting to Planet {currentStep + 1} ({formatMultiplier(nextMultiplier)})
            </span>
          )}
          {status === 'orbiting' && (
            <span className="text-cyan-400 font-bold">
              ✓ Planet {currentStep} Secured · Next: {formatMultiplier(nextMultiplier)}
            </span>
          )}
          {status === 'crashed' && (
            <span className="text-rose-400 font-bold">
              💥 Meteor Collision · Journey Busted at Planet {currentStep}
            </span>
          )}
          {status === 'cashed_out' && (
            <span className="text-cyan-300 font-bold">
              🎉 Safely Cashed Out ${formatMoney(currentPayout)} ({formatMultiplier(currentMultiplier)})!
            </span>
          )}
        </div>
      </div>

      {/* 4. Planetary Track Canvas (Horizontal Scroll Area) */}
      <div
        ref={scrollRef}
        className="relative z-10 w-full flex-1 overflow-x-auto overflow-y-hidden flex items-center pl-0 pr-0 scrollbar-none"
        style={{ scrollBehavior: 'smooth' }}
      >
        <div className="relative flex items-center min-w-max gap-0 py-6">
          {/* Spaceport Launch Base (Starts flush on the left border, plane sits on the patti) */}
          <div id="stellar-base-start" className="relative shrink-0 flex items-center select-none w-52 h-64">
            {/* SVG Illustration of Station, Dome, and Cantilever Patti */}
            <svg
              viewBox="0 0 208 256"
              className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            >
              <defs>
                <linearGradient id="stationMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="stationDeck" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="pattiTopGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                  <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity="1" />
                </linearGradient>
              </defs>

              {/* Antenna Mast with Beacon Light at top of dome */}
              <line
                x1="38"
                y1="20"
                x2="38"
                y2="68"
                stroke="#64748b"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="38" cy="18" r="3.5" fill="#ef4444" className="animate-ping" />
              <circle cx="38" cy="18" r="2.5" fill="#f87171" />

              {/* Lower Support Tower Column flush with left: x=0 */}
              <path d="M 0 178 L 60 178 L 72 256 L 0 256 Z" fill="#14181d" />

              {/* Observation Dome Tower flush with left: x=0 */}
              <ellipse cx="38" cy="116" rx="38" ry="54" fill="url(#stationMetal)" />
              {/* Window slits */}
              <rect x="18" y="96" width="9" height="22" rx="2" fill="#38bdf8" opacity="0.6" />
              <rect x="34" y="94" width="11" height="25" rx="2" fill="#38bdf8" opacity="0.85" />
              <rect x="52" y="96" width="9" height="22" rx="2" fill="#38bdf8" opacity="0.6" />

              {/* Cantilever Launch Platform "Patti" (flat horizontal slab from x=0 to x=195, top at y=166) */}
              <polygon
                points="0,166 195,166 172,184 0,184"
                fill="url(#stationDeck)"
                stroke="#475569"
                strokeWidth="1.5"
              />
              {/* Glowing Runway Edge Line on the Patti */}
              <line
                x1="45"
                y1="166"
                x2="195"
                y2="166"
                stroke="url(#pattiTopGlow)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Runway indicator light dashes on the patti edge */}
              <circle cx="90" cy="175" r="2" fill="#22d3ee" opacity="0.8" />
              <circle cx="125" cy="175" r="2" fill="#22d3ee" opacity="0.8" />
              <circle cx="160" cy="175" r="2" fill="#22d3ee" opacity="0.8" />

              {/* Structural Truss Support Under the Patti */}
              <polygon points="0,184 135,184 72,230 0,230" fill="#0f172a" />
            </svg>

            {/* Plane / Rocket resting directly on top of the Patti */}
            {currentStep === 0 && !isTravelling && (
              <div
                className="absolute z-20 pointer-events-none"
                style={{
                  left: 82,
                  top: 82,
                  width: 92,
                  height: 92,
                }}
              >
                <CocoRocket isTravelling={false} size={92} />
              </div>
            )}
          </div>

          {/* Dotted Trajectory Line connecting Planets */}
          <div className="flex items-center">
            {planets.map((planet) => {
              const isCurrent =
                currentStep === planet.step &&
                !(status === 'cashed_out' && planet.step === planets.length);
              const isTarget = currentStep + 1 === planet.step;
              const isPassed =
                currentStep > planet.step ||
                (status === 'cashed_out' && currentStep >= planet.step);
              const isCrashNode = isBusted && currentStep === planet.step;

              return (
                <div key={planet.step} className="flex items-center shrink-0">
                  {/* Connector Dotted Dots: • • • */}
                  <div className="flex items-center justify-center gap-2 px-3 sm:px-4">
                    <span
                      className={`size-2 rounded-full transition-colors ${
                        isPassed ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]' : 'bg-white/20'
                      }`}
                    />
                    <span
                      className={`size-2 rounded-full transition-colors ${
                        isPassed ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]' : 'bg-white/20'
                      }`}
                    />
                    <span
                      className={`size-2 rounded-full transition-colors ${
                        isPassed ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]' : 'bg-white/20'
                      }`}
                    />
                  </div>

                  {/* Planet Celestial Body Node (Enlarged crisp icon matching screenshot) */}
                  <div id={`stellar-planet-${planet.step}`} className="relative">
                    <PlanetNode
                      planet={planet}
                      isCurrent={isCurrent}
                      isTarget={isTarget}
                      isPassed={isPassed}
                      isCrashed={isCrashNode}
                      size={92}
                    />

                    {/* 1. Smooth In-Flight Rocket Swooping from Previous Planet to Next */}
                    {isTravelling && planet.step === currentStep + 1 && (
                      <motion.div
                        key={`travelling-${planet.step}`}
                        initial={{
                          x: currentStep === 0 ? -176 : -140,
                          y: 0,
                          rotate: -4,
                        }}
                        animate={{
                          x: 0,
                          y: [0, -22, 2, 0],
                          rotate: [-4, -13, 4, 0],
                        }}
                        transition={{
                          duration: 0.68,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute -top-3.5 -left-3.5 z-30 pointer-events-none"
                      >
                        <CocoRocket isTravelling={true} size={92} />
                      </motion.div>
                    )}

                    {/* 2. Coco Rocket parked safely in orbit around this planet */}
                    {!isTravelling && !isCrashNode && isCurrent && (
                      <div className="absolute -top-3.5 -left-3.5 z-30 pointer-events-none g-stellar-bob">
                        <CocoRocket isTravelling={false} size={92} />
                      </div>
                    )}

                    {/* 3. Crash Collision: Incoming Asteroid Smash + Broken Rocket & Broken Helmet */}
                    {isCrashNode && (
                      <>
                        {/* Asteroid hurtling from top-right and smashing into Coco */}
                        <SmashAsteroid size={82} className="-top-16 -right-16" />

                        {/* Fiery Impact Explosion & Shockwave */}
                        <div className="absolute -inset-8 z-30 flex items-center justify-center pointer-events-none">
                          <div className="absolute size-36 rounded-full border-4 border-rose-500 animate-ping opacity-90" />
                          <div className="absolute size-28 rounded-full bg-gradient-to-r from-orange-500 via-rose-600 to-amber-400 blur-lg opacity-90 animate-pulse" />
                          <div className="absolute size-16 rounded-full bg-white blur-md opacity-95 animate-ping" />
                        </div>

                        {/* Broken Rocket Debris & Shattered Helmet Coco */}
                        <div className="absolute -top-5 -left-5 z-30 pointer-events-none">
                          <BrokenRocketCoco size={98} />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Connector Dotted Dots leading to Destination Spaceport Base */}
            <div className="flex items-center justify-center gap-2 px-3 sm:px-4 shrink-0">
              <span
                className={`size-2 rounded-full transition-colors ${
                  currentStep > planets.length ||
                  (status === 'cashed_out' && currentStep >= planets.length)
                    ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]'
                    : 'bg-white/20'
                }`}
              />
              <span
                className={`size-2 rounded-full transition-colors ${
                  currentStep > planets.length ||
                  (status === 'cashed_out' && currentStep >= planets.length)
                    ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]'
                    : 'bg-white/20'
                }`}
              />
              <span
                className={`size-2 rounded-full transition-colors ${
                  currentStep > planets.length ||
                  (status === 'cashed_out' && currentStep >= planets.length)
                    ? 'bg-cyan-400 shadow-[0_0_8px_#06b6d4]'
                    : 'bg-white/20'
                }`}
              />
            </div>

            {/* Destination Spaceport Base (Right Stand where rocket lands and rests upon completing voyage) */}
            <div
              id="stellar-base-dest"
              className="relative shrink-0 flex items-center select-none w-80 h-64 ml-1 mr-0"
            >
              {/* Sweeping Celebration Searchlights on Total Win */}
              {isTotalWin && (
                <>
                  <div className="absolute -top-32 right-12 w-20 h-52 bg-gradient-to-t from-cyan-400/35 via-emerald-400/20 to-transparent blur-lg pointer-events-none g-stellar-beam-1" />
                  <div className="absolute -top-36 right-24 w-20 h-56 bg-gradient-to-t from-emerald-400/35 via-teal-300/20 to-transparent blur-lg pointer-events-none g-stellar-beam-2" />
                </>
              )}

              {/* Floating Victory Sparkles / Stardust on Total Win */}
              {isTotalWin && (
                <div className="absolute inset-0 pointer-events-none overflow-visible">
                  <div className="absolute left-16 top-10 size-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#34d399] g-stellar-sparkle-1" />
                  <div className="absolute left-28 top-20 size-1.5 rounded-full bg-cyan-200 shadow-[0_0_8px_#38bdf8] g-stellar-sparkle-2" />
                  <div className="absolute left-36 top-14 size-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047] g-stellar-sparkle-3" />
                  <div className="absolute left-48 top-22 size-1.5 rounded-full bg-emerald-200 shadow-[0_0_8px_#6ee7b7] g-stellar-sparkle-4" />
                </div>
              )}

              {/* SVG Illustration of Station, Dome, and Cantilever Patti */}
              <svg
                viewBox="0 0 320 256"
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
              >
                <defs>
                  <linearGradient id="destStationMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="35%" stopColor="#334155" />
                    <stop offset="75%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <linearGradient id="destStationDeck" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#64748b" />
                    <stop offset="40%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <linearGradient id="destPattiTopGlow" x1="100%" y1="0%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#34d399" stopOpacity="1" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.9" />
                  </linearGradient>
                  <linearGradient id="destWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>

                  {/* Vibrant Neon Glow Filter */}
                  <filter id="destNeonGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  {/* Beacon Halo Filter */}
                  <filter id="beaconHalo" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="7" result="blur1" />
                    <feGaussianBlur stdDeviation="2.5" result="blur2" />
                    <feMerge>
                      <feMergeNode in="blur1" />
                      <feMergeNode in="blur2" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  {/* Runway Underglow Filter */}
                  <filter id="runwayUnderGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                  </filter>
                </defs>

                {/* Symmetrical Mirrored Base: Dome on right edge (x=320), Patti extending leftwards */}
                <g transform="translate(320, 0) scale(-1, 1)">
                  {/* Antenna Mast with Victory Beacon at top of destination dome */}
                  <line
                    x1="58"
                    y1="12"
                    x2="58"
                    y2="54"
                    stroke="#94a3b8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="48"
                    y1="24"
                    x2="68"
                    y2="24"
                    stroke="#64748b"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="51"
                    y1="34"
                    x2="65"
                    y2="34"
                    stroke="#64748b"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  {/* Beacon Light on Mast Head */}
                  {isTotalWin ? (
                    <>
                      <circle cx="58" cy="10" r="16" fill="none" stroke="#10b981" strokeWidth="1.5" className="animate-ping" opacity="0.8" />
                      <circle cx="58" cy="10" r="10" fill="#10b981" filter="url(#beaconHalo)" opacity="0.95" />
                      <circle cx="58" cy="10" r="5" fill="#34d399" />
                      <circle cx="58" cy="10" r="2.2" fill="#ffffff" />
                    </>
                  ) : (
                    <>
                      <circle cx="58" cy="10" r="4" fill="#10b981" className="animate-pulse" />
                      <circle cx="58" cy="10" r="2.5" fill="#34d399" />
                    </>
                  )}

                  {/* Lower Support Tower Column flush with right edge: x=0 to x=85 */}
                  <path d="M 0 176 L 85 176 L 105 256 L 0 256 Z" fill="#14181d" />
                  <line x1="0" y1="210" x2="95" y2="210" stroke="#334155" strokeWidth="1.2" />

                  {/* Observation Dome Tower flush with right edge */}
                  <ellipse cx="58" cy="112" rx="52" ry="60" fill="url(#destStationMetal)" stroke="#475569" strokeWidth="1.5" />
                  <path d="M 20 85 A 46 54 0 0 1 96 85" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.25" strokeLinecap="round" />

                  {/* Window Slits glowing brightly on Total Win */}
                  <rect
                    x="22"
                    y="92"
                    width="12"
                    height="30"
                    rx="3"
                    fill={isTotalWin ? 'url(#destWindowGrad)' : '#38bdf8'}
                    filter={isTotalWin ? 'url(#destNeonGlow)' : undefined}
                    className={isTotalWin ? 'g-stellar-window-glow' : undefined}
                    opacity={isTotalWin ? 1 : 0.65}
                  />
                  <rect
                    x="40"
                    y="90"
                    width="14"
                    height="34"
                    rx="3"
                    fill={isTotalWin ? 'url(#destWindowGrad)' : '#38bdf8'}
                    filter={isTotalWin ? 'url(#destNeonGlow)' : undefined}
                    className={isTotalWin ? 'g-stellar-window-glow' : undefined}
                    opacity={isTotalWin ? 1 : 0.9}
                  />
                  <rect
                    x="60"
                    y="90"
                    width="14"
                    height="34"
                    rx="3"
                    fill={isTotalWin ? 'url(#destWindowGrad)' : '#38bdf8'}
                    filter={isTotalWin ? 'url(#destNeonGlow)' : undefined}
                    className={isTotalWin ? 'g-stellar-window-glow' : undefined}
                    opacity={isTotalWin ? 1 : 0.9}
                  />
                  <rect
                    x="80"
                    y="92"
                    width="12"
                    height="30"
                    rx="3"
                    fill={isTotalWin ? 'url(#destWindowGrad)' : '#38bdf8'}
                    filter={isTotalWin ? 'url(#destNeonGlow)' : undefined}
                    className={isTotalWin ? 'g-stellar-window-glow' : undefined}
                    opacity={isTotalWin ? 1 : 0.65}
                  />

                  {/* Cantilever Runway Patti (flat horizontal slab from x=0 to x=295, top at y=166) */}
                  <polygon
                    points="0,166 295,166 268,184 0,184"
                    fill="url(#destStationDeck)"
                    stroke="#475569"
                    strokeWidth="1.5"
                  />

                  {/* Glowing Runway Edge Line on the Patti */}
                  <line
                    x1="8"
                    y1="166"
                    x2="295"
                    y2="166"
                    stroke="url(#destPattiTopGlow)"
                    strokeWidth={isTotalWin ? 3.5 : 2.5}
                    strokeLinecap="round"
                    filter={isTotalWin ? 'url(#destNeonGlow)' : undefined}
                  />

                  {/* Surface Runway Chevrons pointing towards docking bay */}
                  <path
                    d="M 220 172 L 226 175 L 220 178 M 235 172 L 241 175 L 235 178 M 250 172 L 256 175 L 250 178"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isTotalWin ? 0.9 : 0.5}
                  />

                  {/* Runway indicator light dashes on the patti edge */}
                  {[50, 95, 140, 185, 230, 275].map((cx, idx) => (
                    <g key={cx}>
                      {isTotalWin && (
                        <circle
                          cx={cx}
                          cy="175"
                          r="5"
                          fill="#10b981"
                          opacity="0.4"
                          filter="url(#beaconHalo)"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy="175"
                        r={isTotalWin ? 3.2 : 2.2}
                        fill={idx % 2 === 0 ? '#10b981' : '#22d3ee'}
                        opacity={isTotalWin ? 1 : 0.85}
                        className={
                          isTotalWin
                            ? idx % 2 === 0
                              ? 'g-stellar-light-1'
                              : 'g-stellar-light-2'
                            : undefined
                        }
                      />
                    </g>
                  ))}

                  {/* Structural Truss Support Under the Patti */}
                  <polygon points="0,184 210,184 95,246 0,246" fill="#0f172a" />
                  <line x1="70" y1="184" x2="35" y2="246" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="140" y1="184" x2="70" y2="246" stroke="#1e293b" strokeWidth="2.2" />

                  {/* Under-deck neon space illumination on Total Win */}
                  {isTotalWin && (
                    <rect
                      x="15"
                      y="184"
                      width="220"
                      height="4"
                      fill="#10b981"
                      opacity="0.65"
                      filter="url(#runwayUnderGlow)"
                    />
                  )}
                </g>
              </svg>

              {/* 1. In-Flight Rocket swooping into Destination Base */}
              {isTravelling && currentStep > planets.length && (
                <motion.div
                  key="travelling-destination"
                  initial={{
                    x: -190,
                    y: 0,
                    rotate: -4,
                  }}
                  animate={{
                    x: 0,
                    y: [0, -22, 2, 0],
                    rotate: [-4, -10, 2, 0],
                  }}
                  transition={{
                    duration: 0.68,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute z-30 pointer-events-none"
                  style={{
                    left: 65,
                    top: 82,
                    width: 92,
                    height: 92,
                  }}
                >
                  <CocoRocket isTravelling={true} size={92} />
                </motion.div>
              )}

              {/* 2. Rocket docked and resting safely on top of the Patti (matching initial state) */}
              {!isTravelling && isTotalWin && (
                <div
                  className="absolute z-20 pointer-events-none g-stellar-bob"
                  style={{
                    left: 65,
                    top: 82,
                    width: 92,
                    height: 92,
                  }}
                >
                  {/* Circular Docking Landing Pad Aura on Total Win */}
                  <div className="absolute -bottom-2 -left-2 -right-2 h-7 rounded-full border border-emerald-400/80 bg-emerald-500/20 shadow-[0_0_22px_rgba(16,185,129,0.85)] animate-pulse pointer-events-none" />

                  <CocoRocket isTravelling={false} size={92} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Result Toast */}
      {lastResult && (
        <StageResultToast
          show={status === 'crashed' || status === 'cashed_out'}
          resultKey={`${lastResult.id}-${lastResult.outcome}-${lastResult.finalMultiplier}-${lastResult.payout}`}
          tone={isWon ? 'win' : 'loss'}
          label={isWon ? 'CASHED OUT' : 'METEOR CRASH'}
          value={
            isWon
              ? `+$${formatMoney(lastResult.payout)} (${formatMultiplier(lastResult.finalMultiplier)})`
              : '0.00x'
          }
          className={cn(
            'backdrop-blur-md transition-all duration-300',
            isWon
              ? 'border-cyan-400/80 bg-[#07131e]/95 shadow-[0_0_24px_rgba(6,182,212,0.4)] text-cyan-400'
              : 'border-rose-500/80 bg-[#170910]/95 shadow-[0_0_24px_rgba(244,63,94,0.4)] text-rose-400',
          )}
        />
      )}
    </div>
  );
}

/**
 * Stage Top Status for GameZone header
 */
export function StellarRushStatus() {
  const status = useStellarRushStore((s) => s.status);
  const currentMultiplier = useStellarRushStore((s) => s.currentMultiplier);
  const currentStep = useStellarRushStore((s) => s.currentStep);
  const difficulty = useStellarRushStore((s) => s.difficulty);

  const maxPlanets = DIFFICULTY_CONFIGS[difficulty].maxPlanets;
  if (status === 'cashed_out' || currentStep > maxPlanets) {
    return (
      <StageStatus tone="win" className="border-cyan-400/50 bg-[#07131e]/90 text-cyan-400 font-bold">
        Cashed Out
      </StageStatus>
    );
  }
  if (status === 'launching' || status === 'travelling') {
    return (
      <StageStatus tone="info" live className="border-cyan-500/40 bg-[#07131e]/90 text-cyan-300">
        Travelling...
      </StageStatus>
    );
  }
  if (status === 'orbiting') {
    return (
      <StageStatus tone="gold" className="border-amber-400/50 bg-[#07131e]/90 text-amber-300 font-bold">
        Orbiting · {formatMultiplier(currentMultiplier)}
      </StageStatus>
    );
  }
  if (status === 'crashed') {
    return (
      <StageStatus tone="loss" className="border-rose-500/50 bg-[#170910]/90 text-rose-400 font-bold">
        Crashed
      </StageStatus>
    );
  }
  return <StageStatus className="border-white/10 bg-[#07131e]/90 text-white/80">READY</StageStatus>;
}

const toneFor = (multiplier: number, outcome: string): GameTagTone =>
  outcome === 'loss' || multiplier === 0
    ? 'loss'
    : multiplier >= 10
      ? 'gold'
      : 'win';

/**
 * Stage Top Right Recent Pills (Same design as all games)
 */
export function StellarRushRecent() {
  const isDemo = useIsDemoSession();
  const demoHistory = useStellarRushStore((s) => s.demoHistory);
  const history = useStellarRushStore((s) => s.history);
  const pills = useStellarRushStore((s) => s.pills);
  const activeHistory = isDemo ? demoHistory : history;

  const items =
    activeHistory.length > 0
      ? activeHistory.slice(0, 8).map((r) => ({
          id: r.id,
          label: formatMultiplier(r.finalMultiplier),
          tone: toneFor(r.finalMultiplier, r.outcome),
          title:
            r.outcome === 'win'
              ? `Cashed out at ${formatMultiplier(r.finalMultiplier)} · Payout: $${formatMoney(r.payout)}`
              : `Crashed at Planet ${r.crashedAtStep ?? 1}`,
        }))
      : pills.slice(0, 8).map((p) => ({
          id: p.id,
          label: p.label,
          tone: p.isWin ? ('win' as const) : ('loss' as const),
        }));

  return <RecentResults items={items} max={6} />;
}

