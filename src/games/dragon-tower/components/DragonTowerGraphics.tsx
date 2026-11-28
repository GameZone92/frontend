import type { ReactNode } from 'react';
import { cn } from '../../core';
import '../dragon-tower.css';

/**
 * Vector Low-Poly Faceted Stone Dragon Head Graphic
 * Exactly matching Stake Dragon Head Reference (media_1794916190993_fd9591e2.png):
 * - Smooth arched dorsal neck dome with 3 diamond spine crests
 * - Crown horns curving up and outward with central diamond forehead crest
 * - 4 small curved forehead spike hornlets (2 on each side)
 * - 3 sharp stepped cheek frills on each side
 * - Slanted glowing cyan reptilian eyes with under-eye diamond facets
 * - Faceted snout bridge with dual dark nostril slits
 * - Open snarling maw with razor canine fangs and glowing cyan plasma throat
 * - Triple-pointed bearded chin resting directly on the stone parapet
 */
export function DragonHeadGraphic({
  glowing = false,
  mood = 'neutral',
}: {
  glowing?: boolean;
  mood?: 'neutral' | 'win' | 'lose';
}) {
  const isAngry = mood === 'lose';
  const isWin = mood === 'win';

  const eyeColor = isAngry ? '#5de5ff' : isWin ? '#fbbf24' : '#5de5ff';
  const glowFilter = isAngry
    ? 'drop-shadow(0 0 10px rgba(93,229,255,1))'
    : isWin
    ? 'drop-shadow(0 0 10px rgba(251,191,36,0.9))'
    : glowing
    ? 'drop-shadow(0 0 8px rgba(93,229,255,0.9))'
    : 'drop-shadow(0 0 5px rgba(93,229,255,0.6))';

  return (
    <g className="select-none">
      <defs>
        <radialGradient id="dragonMouthPlasma" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#5de5ff" stopOpacity="0.95" />
          <stop offset="85%" stopColor="#0284c7" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#031626" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Dorsal Dome & Arch of Neck (Smooth dome rising behind head) */}
      <path
        d="M -18 -48 C -18 -75 -14 -95 0 -95 C 14 -95 18 -75 18 -48 Z"
        fill="#5a7386"
        stroke="#1a2732"
        strokeWidth="1.2"
      />
      {/* Left shadow facet of neck dome */}
      <path
        d="M -18 -48 C -18 -75 -14 -95 0 -95 L 0 -48 Z"
        fill="#475c6c"
        opacity="0.6"
      />
      {/* Right highlight facet of neck dome */}
      <path
        d="M 0 -95 C 14 -95 18 -75 18 -48 L 0 -48 Z"
        fill="#6b859d"
        opacity="0.3"
      />

      {/* 2. Dorsal Spine Diamonds along Neck Centerline */}
      {/* Top Spine 1 */}
      <polygon points="0,-95 -2.5,-88 0,-81 2.5,-88" fill="#a6c0d8" stroke="#1e2c38" strokeWidth="0.8" />
      {/* Mid Spine 2 */}
      <polygon points="0,-87 -3,-80 0,-73 3,-80" fill="#7b9db8" stroke="#1e2c38" strokeWidth="0.8" />
      {/* Lower Spine 3 */}
      <polygon points="0,-79 -3.5,-72 0,-65 3.5,-72" fill="#6b859d" stroke="#1e2c38" strokeWidth="0.8" />

      {/* 3. Upright Sleek Horns (Curving up and outward matching user image) */}
      {/* Left Horn */}
      <polygon points="-27,-48 -24.5,-73 -15,-58" fill="#475c6c" stroke="#1a2732" strokeWidth="1" />
      <polygon points="-15,-58 -24.5,-73 -8,-62" fill="#5a7386" stroke="#1a2732" strokeWidth="1" />
      {/* Right Horn */}
      <polygon points="15,-58 24.5,-73 8,-62" fill="#7b9db8" stroke="#1a2732" strokeWidth="1" />
      <polygon points="27,-48 24.5,-73 15,-58" fill="#6b859d" stroke="#1a2732" strokeWidth="1" />

      {/* 4. Central Diamond Forehead Crest (Crest 4) */}
      <polygon points="0,-75 -5,-66 0,-57" fill="#8ca5b8" stroke="#1a2732" strokeWidth="0.8" />
      <polygon points="0,-75 5,-66 0,-57" fill="#a6c0d8" stroke="#1a2732" strokeWidth="0.8" />

      {/* 5. Four Forehead Spike Hornlets (2 on left, 2 on right) */}
      <polygon points="-16,-60 -18,-64 -14,-62" fill="#a6c0d8" stroke="#1a2732" strokeWidth="0.6" />
      <polygon points="-14,-53 -17,-57 -12,-55" fill="#a6c0d8" stroke="#1a2732" strokeWidth="0.6" />
      <polygon points="16,-60 18,-64 14,-62" fill="#a6c0d8" stroke="#1a2732" strokeWidth="0.6" />
      <polygon points="14,-53 17,-57 12,-55" fill="#a6c0d8" stroke="#1a2732" strokeWidth="0.6" />

      {/* 6. Forehead Main Brow Plates */}
      <polygon points="0,-57 -5,-66 -16,-52 -8,-40 0,-42" fill="#5a7386" stroke="#1a2732" strokeWidth="0.8" />
      <polygon points="0,-57 5,-66 16,-52 8,-40 0,-42" fill="#7b9db8" stroke="#1a2732" strokeWidth="0.8" />

      {/* 7. The 3 Stepped Sharp Cheek Spikes on Each Side */}
      {/* Left Cheek Spikes (Shadow Side) */}
      <polygon points="-18,-52 -28.7,-44 -19,-36" fill="#475c6c" stroke="#1a2732" strokeWidth="1" />
      <polygon points="-19,-36 -27.3,-33.6 -18,-25" fill="#3d505e" stroke="#1a2732" strokeWidth="1" />
      <polygon points="-18,-25 -23,-21 -14,-17" fill="#334452" stroke="#1a2732" strokeWidth="1" />

      {/* Right Cheek Spikes (Highlight Side) */}
      <polygon points="18,-52 28.7,-44 19,-36" fill="#6b859d" stroke="#1a2732" strokeWidth="1" />
      <polygon points="19,-36 27.3,-33.6 18,-25" fill="#5f7385" stroke="#1a2732" strokeWidth="1" />
      <polygon points="18,-25 23,-21 14,-17" fill="#4b6070" stroke="#1a2732" strokeWidth="1" />

      {/* 8. Deep Eye Sockets & Slanted Cyan Glowing Reptilian Eyes */}
      {/* Left Eye */}
      <polygon points="-15,-42 -6,-39 -8,-30 -17,-33" fill="#020f19" />
      <polygon
        points="-14.5,-41 -7,-38 -9,-31 -16,-34"
        fill={eyeColor}
        filter={glowFilter}
        className={glowing || isAngry ? 'animate-pulse' : ''}
      />
      <line x1="-11.5" y1="-41" x2="-12" y2="-32" stroke="#020f19" strokeWidth="1.2" />
      {/* Cheek facet diamond under left eye */}
      <polygon points="-15,-30 -11,-24 -17,-26" fill={eyeColor} opacity="0.8" />

      {/* Right Eye */}
      <polygon points="15,-42 6,-39 8,-30 17,-33" fill="#020f19" />
      <polygon
        points="14.5,-41 7,-38 9,-31 16,-34"
        fill={eyeColor}
        filter={glowFilter}
        className={glowing || isAngry ? 'animate-pulse' : ''}
      />
      <line x1="11.5" y1="-41" x2="12" y2="-32" stroke="#020f19" strokeWidth="1.2" />
      {/* Cheek facet diamond under right eye */}
      <polygon points="15,-30 11,-24 17,-26" fill={eyeColor} opacity="0.8" />

      {/* 9. Faceted Snout Bridge & Dark Slit Nostrils */}
      <polygon points="0,-42 -4.5,-38 -4.5,-23 0,-21" fill="#5a7386" />
      <polygon points="0,-42 4.5,-38 4.5,-23 0,-21" fill="#7b9db8" />
      <polygon points="0,-42 -8,-35 -5.5,-20 0,-18" fill="#4b6070" stroke="#1a2732" strokeWidth="0.8" />
      <polygon points="0,-42 8,-35 5.5,-20 0,-18" fill="#6b859d" stroke="#1a2732" strokeWidth="0.8" />
      <line x1="0" y1="-42" x2="0" y2="-18" stroke="#a6c0d8" strokeWidth="0.8" />

      {/* Nostrils */}
      <polygon points="-4,-23 -2.5,-21 -5,-20" fill="#020f19" />
      <polygon points="4,-23 2.5,-21 5,-20" fill="#020f19" />

      {/* 10. Open Snarling Maw with Blazing Electric Cyan Throat & Fangs */}
      {/* Dark Mouth Cavity */}
      <path d="M -9 -18 L 9 -18 L 7 -4 L 0 -1 L -7 -4 Z" fill="#020f19" stroke="#1a2732" strokeWidth="1.2" />

      {/* Blazing Cyan Plasma Throat Center */}
      <ellipse
        cx="0"
        cy="-14"
        rx="5.5"
        ry="4"
        fill="url(#dragonMouthPlasma)"
        filter="drop-shadow(0 0 8px #5de5ff)"
        className={isAngry ? 'animate-pulse' : ''}
      />
      <ellipse cx="0" cy="-14" rx="3.2" ry="2" fill="#ffffff" opacity="0.9" />

      {/* Upper Ivory Canine Fangs (Pointing DOWN) */}
      <polygon points="-9,-18 -7.5,-10 -6,-18" fill="#ffffff" stroke="#020f19" strokeWidth="0.6" />
      <polygon points="9,-18 7.5,-10 6,-18" fill="#ffffff" stroke="#020f19" strokeWidth="0.6" />
      {/* Upper Incisors */}
      <polygon points="-4,-18 -3,-14 -2,-18" fill="#f1f5f9" />
      <polygon points="4,-18 3,-14 2,-18" fill="#f1f5f9" />

      {/* Lower Fangs (Pointing UP) */}
      <polygon points="-7,-6 -6,-11 -5,-6" fill="#ffffff" stroke="#020f19" strokeWidth="0.5" />
      <polygon points="7,-6 6,-11 5,-6" fill="#ffffff" stroke="#020f19" strokeWidth="0.5" />

      {/* 11. Triple-Pointed Bearded Chin (Resting on center parapet block) */}
      <polygon
        points="-8,-4 -5.6,0 -3,-3 0,-1.5 3,-3 5.6,0 8,-4 0,-7"
        fill="#475c6c"
        stroke="#1a2732"
        strokeWidth="1"
      />
    </g>
  );
}

/**
 * Authentic Stone Dragon Head perched on the stone parapet at the top of the tower.
 * When mood is 'lose' (bust / red skull), the head roars with blazing electric cyan eyes and open jaws.
 */
export function DragonHead({
  glowing = false,
  mood = 'neutral',
  className,
}: {
  glowing?: boolean;
  mood?: 'neutral' | 'win' | 'lose';
  className?: string;
}) {
  const isAngry = mood === 'lose';

  return (
    <div
      className={cn(
        'relative flex flex-col items-center select-none',
        isAngry && 'animate-head-angry-roar',
        className,
      )}
    >
      <svg
        viewBox="-45 -100 90 105"
        className="w-24 sm:w-28 h-auto select-none overflow-visible transition-all duration-300"
      >
        <DragonHeadGraphic glowing={glowing} mood={mood} />
      </svg>
    </div>
  );
}

/**
 * Authentic Blossoming Dragon Egg Pod (Safe Tile)
 * Big glowing royal sapphire blue egg orb nestled in white blossoming petals.
 */
export function DragonEgg({
  faded = false,
  isOpening = false,
  className = 'size-8 sm:size-10',
}: {
  faded?: boolean;
  isOpening?: boolean;
  className?: string;
}) {
  const petalFill = faded ? '#64748b' : '#f8fafc';
  const petalStroke = faded ? '#94a3b8' : '#cbd5e1';
  const petalShade = faded ? '#475569' : '#e2e8f0';

  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none',
        isOpening && 'animate-egg-bloom',
        faded ? 'opacity-85' : 'drop-shadow-[0_4px_14px_rgba(59,130,246,0.7)]',
      )}
    >
      <svg
        viewBox="5 17 50 47"
        className={cn(
          'select-none overflow-visible transition-all duration-300',
          className,
        )}
      >
        <defs>
          <radialGradient id="eggSapphireGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#bfdbfe" />
            <stop offset="30%" stopColor="#60a5fa" />
            <stop offset="70%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>

          <radialGradient id="eggDimmedGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="35%" stopColor="#475569" />
            <stop offset="70%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </radialGradient>

          <linearGradient id="petalWhiteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={faded ? '#94a3b8' : '#ffffff'} />
            <stop offset="65%" stopColor={petalFill} />
            <stop offset="100%" stopColor={petalShade} />
          </linearGradient>
        </defs>

        {/* 1. BACK PETALS */}
        <path
          d="M 30 56 C 24 50 16 38 18 26 C 24 34 28 46 30 56 Z"
          fill={petalShade}
          opacity="0.85"
        />
        <path
          d="M 30 56 C 36 50 44 38 42 26 C 36 34 32 46 30 56 Z"
          fill={petalShade}
          opacity="0.85"
        />

        {/* 2. INNER SAPPHIRE BLUE EGG ORB */}
        <g className={isOpening ? 'animate-orb-emerge' : ''}>
          <ellipse
            cx="30"
            cy="38"
            rx="12"
            ry="16"
            fill={faded ? 'url(#eggDimmedGrad)' : 'url(#eggSapphireGrad)'}
            stroke={faded ? '#1e293b' : '#1d4ed8'}
            strokeWidth="1.2"
          />

          {/* Silver / Cyan Top Spire Tip */}
          <polygon
            points="30,18 27.5,23.5 32.5,23.5"
            fill={faded ? '#94a3b8' : '#e0f2fe'}
            stroke={faded ? '#64748b' : '#38bdf8'}
            strokeWidth="0.8"
          />

          {!faded ? (
            <>
              {/* Gloss Curve */}
              <path
                d="M 23.5 30 C 22.5 35 23.5 42 25.5 46"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity="0.75"
              />
              <circle cx="25.5" cy="29" r="1.5" fill="#ffffff" />
              <path
                d="M 30 32 L 34 38 L 31 46"
                stroke="#93c5fd"
                strokeWidth="1"
                strokeLinecap="round"
                fill="none"
                opacity="0.5"
              />
            </>
          ) : (
            <>
              {/* Muted gloss curve for faded egg so it still has crystal definition */}
              <path
                d="M 24 31 C 23.5 35 24 40 25.5 44"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.4"
              />
            </>
          )}
        </g>

        {/* 3. FRONT BLOSSOMING PETALS */}
        <g className={isOpening ? 'animate-petal-left' : ''}>
          <path
            d="M 30 60 C 19 60 9 50 7 36 C 9 44 17 56 26 58 Z"
            fill="url(#petalWhiteGrad)"
            stroke={petalStroke}
            strokeWidth="1.4"
          />
        </g>

        <g className={isOpening ? 'animate-petal-right' : ''}>
          <path
            d="M 30 60 C 41 60 51 50 53 36 C 51 44 43 56 34 58 Z"
            fill="url(#petalWhiteGrad)"
            stroke={petalStroke}
            strokeWidth="1.4"
          />
        </g>

        <path
          d="M 22 52 C 24 64 36 64 38 52 C 34 58 26 58 22 52 Z"
          fill="url(#petalWhiteGrad)"
          stroke={petalStroke}
          strokeWidth="1.2"
        />
        <ellipse cx="30" cy="62" rx="7" ry="1.8" fill="#0f172a" opacity="0.35" />
      </svg>
    </div>
  );
}

/**
 * Fiery Skull wrapped in fierce Pink/Red flames matching Stake screenshot.
 * Flames and sparks burst high and wide outside the tile pill into the rows above.
 */
export function ToxicSkull({
  faded = false,
  isBursting = false,
  className = 'w-24 sm:w-28 h-24 sm:h-28',
}: {
  faded?: boolean;
  isBursting?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none overflow-visible pointer-events-none',
        isBursting && 'animate-skull-burst',
        faded && 'opacity-40 grayscale-[40%]',
      )}
    >
      <svg
        viewBox="-50 -50 100 100"
        className={cn(
          'select-none overflow-visible transition-all duration-300 pointer-events-none',
          className,
        )}
      >
        <defs>
          <linearGradient id="flameRedCoral" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#881337" />
            <stop offset="25%" stopColor="#be123c" />
            <stop offset="55%" stopColor="#e11d48" />
            <stop offset="80%" stopColor="#f43f5e" />
            <stop offset="92%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>

          <linearGradient id="flameInnerYellow" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="45%" stopColor="#fb923c" />
            <stop offset="80%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          <linearGradient id="flameDimmed" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          <radialGradient id="burstAuraGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#e11d48" stopOpacity="0.45" />
            <stop offset="80%" stopColor="#881337" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Radial Fire Aura spreading outside the pill */}
        {!faded && (
          <ellipse cx="0" cy="-12" rx="48" ry="38" fill="url(#burstAuraGlow)" />
        )}

        {/* Outer & Leaping Tall Coral-Red Flames extending high above the pill */}
        <g className={!faded ? 'animate-fire-burn' : ''}>
          {/* Main Towering Flame Body bursting high outside the tile (top edge of tile is Y = -19; flames leap to Y = -66!) */}
          <path
            d="M -22 12 C -30 4 -32 -8 -22 -20 C -21 -26 -28 -34 -18 -42 C -14 -37 -12 -32 -8 -38 C -6 -50 -4 -62 0 -66 C 4 -60 6 -48 10 -40 C 15 -48 22 -44 20 -32 C 28 -26 32 -14 26 -4 C 32 6 26 16 18 19 C 8 22 -12 22 -22 12 Z"
            fill={faded ? 'url(#flameDimmed)' : 'url(#flameRedCoral)'}
            filter={!faded ? 'drop-shadow(0 -4px 18px rgba(244,63,94,0.95))' : undefined}
            opacity="0.95"
          />

          {!faded && (
            <>
              {/* Inner Licking Yellow/Gold Core Flames leaping upwards to Y = -46 */}
              <path
                d="M -15 8 C -18 0 -18 -14 -10 -26 C -6 -32 -3 -40 0 -46 C 3 -40 6 -32 10 -24 C 16 -14 15 2 10 12 C 3 15 -8 15 -15 8 Z"
                fill="url(#flameInnerYellow)"
                opacity="0.9"
              />

              {/* Center White-Hot Core Lick reaching Y = -28 */}
              <path
                d="M -6 3 C -8 -6 -5 -16 0 -28 C 5 -16 8 -6 5 3 C 2 6 -3 6 -6 3 Z"
                fill="#ffffff"
                opacity="0.95"
              />

              {/* Multiple Glowing Sparks / Embers Flying HIGH Outside the Pill into the rows above */}
              <circle cx="-14" cy="-22" r="2.2" fill="#ffffff" className="animate-skull-spark-1" filter="drop-shadow(0 0 4px #ffffff)" />
              <circle cx="16" cy="-24" r="2.4" fill="#fde047" className="animate-skull-spark-2" filter="drop-shadow(0 0 5px #fde047)" />
              <circle cx="-5" cy="-40" r="2.8" fill="#ffffff" className="animate-skull-spark-3" filter="drop-shadow(0 0 6px #ffffff)" />
              <circle cx="7" cy="-48" r="2.4" fill="#fde047" className="animate-skull-spark-4" filter="drop-shadow(0 0 5px #fde047)" />
              <circle cx="0" cy="-60" r="2.6" fill="#ffffff" className="animate-skull-spark-5" filter="drop-shadow(0 0 6px #ffffff)" />
              <circle cx="-20" cy="-12" r="2" fill="#fda4af" className="animate-skull-spark-1" />
              <circle cx="20" cy="-14" r="2" fill="#fecdd3" className="animate-skull-spark-2" />
              <circle cx="-12" cy="-52" r="2.2" fill="#fde047" className="animate-skull-spark-3" filter="drop-shadow(0 0 4px #fde047)" />
              <circle cx="14" cy="-44" r="2" fill="#fda4af" className="animate-skull-spark-4" />
              <circle cx="-24" cy="2" r="1.6" fill="#fde047" className="animate-skull-spark-5" />
              <circle cx="24" cy="0" r="1.6" fill="#f43f5e" className="animate-skull-spark-1" />
              <circle cx="-2" cy="-68" r="2.2" fill="#ffffff" className="animate-skull-spark-2" filter="drop-shadow(0 0 4px #ffffff)" />
            </>
          )}
        </g>

        {/* Bone Skull - perfectly centered in the tile pill */}
        <g>
          {/* Cranium and Jaw */}
          <path
            d="M -13 -2 C -13 -16 13 -16 13 -2 C 13 5 10 8 7 10 L 7 15 L -7 15 L -7 10 C -10 8 -13 5 -13 -2 Z"
            fill={faded ? '#94a3b8' : '#f8fafc'}
            stroke="#0f172a"
            strokeWidth="2.2"
          />

          {/* Forehead crack */}
          <path
            d="M -1 -12 L 2.5 -8 L 1 -4"
            stroke="#64748b"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Eye Sockets */}
          <ellipse cx="-5.5" cy="-1" rx="4" ry="4.8" fill="#0f172a" />
          <ellipse cx="5.5" cy="-1" rx="4" ry="4.8" fill="#0f172a" />
          {!faded && (
            <>
              {/* Red Glowing Pupils */}
              <circle cx="-5" cy="-1" r="1.5" fill="#ef4444" />
              <circle cx="5" cy="-1" r="1.5" fill="#ef4444" />
              {/* Eye Catchlight Reflection */}
              <circle cx="-4.2" cy="-2" r="0.5" fill="#ffffff" />
              <circle cx="5.8" cy="-2" r="0.5" fill="#ffffff" />
            </>
          )}

          {/* Nose Cavity */}
          <polygon points="0,3.5 -2,7 2,7" fill="#0f172a" />

          {/* Teeth Separators */}
          <path
            d="M -3.5 10.5 L -3.5 15 M 0 10.5 L 0 15 M 3.5 10.5 L 3.5 15"
            stroke="#0f172a"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Stone Tile texture with diagonal etched brick pattern matching Stake Dragon Tower.
 * Border radius set to crisp 4px (rounded-[4px]).
 * When active (green row): NO box-shadow!
 */
export function StoneTileSurface({
  active = false,
  detonated = false,
  cleared = false,
  className,
}: {
  active?: boolean;
  detonated?: boolean;
  cleared?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative size-full rounded-[4px] border transition-all duration-200 overflow-hidden',
        detonated
          ? 'bg-rose-950/90 border-rose-500 shadow-[inset_0_0_12px_rgba(244,63,94,0.6),0_0_16px_rgba(244,63,94,0.7)]'
          : active
          ? 'bg-(--g-success) border-[color-mix(in_oklab,var(--g-success)_75%,black)] shadow-none cursor-pointer'
          : cleared
          ? 'bg-[#2b3031]/90 border-[#383f40]'
          : 'bg-[#42494A] border-[#4e5658] hover:border-[#636d70] hover:brightness-105',
        className,
      )}
    >
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 50"
      >
        {active ? (
          <g stroke="color-mix(in oklab, var(--g-success) 65%, black)" strokeWidth="1.2" opacity="0.75">
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="50" y1="0" x2="50" y2="25" />
            <line x1="25" y1="25" x2="25" y2="50" />
            <line x1="75" y1="25" x2="75" y2="50" />
            <line x1="0" y1="0" x2="100" y2="50" stroke="color-mix(in oklab, var(--g-success) 50%, black)" strokeWidth="0.6" opacity="0.4" />
          </g>
        ) : detonated ? (
          <g stroke="#e11d48" strokeWidth="1.2" opacity="0.6">
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="50" y1="0" x2="50" y2="25" />
            <line x1="25" y1="25" x2="25" y2="50" />
            <line x1="75" y1="25" x2="75" y2="50" />
          </g>
        ) : (
          <g stroke="#353b3c" strokeWidth="1.2" opacity="0.75">
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="50" y1="0" x2="50" y2="25" />
            <line x1="25" y1="25" x2="25" y2="50" />
            <line x1="75" y1="25" x2="75" y2="50" />
            <line x1="0" y1="0" x2="100" y2="50" stroke="#2e3334" strokeWidth="0.5" opacity="0.3" />
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * Scary Jungle Theme Background:
 * - Bingo-inspired dark charcoal/slate color theme merging seamlessly with #202323
 * - Wings precisely matching the stone pill color (#42494A)
 * - Full-bleed dense jungle backdrop (Left & Right cliffs, ruins, bones, glowing mushrooms)
 * - Swaying thick hanging jungle lianas & creepers
 * - Rolling misty jungle floor merging into #202323
 */
export function CaveDecorations({
  mood: _mood = 'neutral',
}: {
  mood?: 'neutral' | 'win' | 'lose';
} = {}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* 1. FULL-BLEED JUNGLE CLIFFS, RUINS, BONES & CANOPY BACKDROP */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full pointer-events-none"
      >
        <defs>
          <linearGradient id="eggGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#0284c7" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0369a1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="60%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="shroomGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id="canopyLightLeft" cx="15%" cy="15%" r="45%">
            <stop offset="0%" stopColor="#1e3428" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#202323" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="canopyLightRight" cx="85%" cy="20%" r="45%">
            <stop offset="0%" stopColor="#1e3428" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#202323" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Base background fill merging with Bingo background */}
        <rect x="0" y="0" width="1200" height="700" fill="#202323" />

        {/* Ambient jungle canopy glow */}
        <rect x="0" y="0" width="1200" height="700" fill="url(#canopyLightLeft)" />
        <rect x="0" y="0" width="1200" height="700" fill="url(#canopyLightRight)" />

        {/* ================= LEFT FLANK: ROCK CLIFFS, LEDGES, EGG & BONE ================= */}
        {/* Charcoal & dark moss rock facets merging with #202323 */}
        <polygon points="0,0 280,0 240,160 150,230 0,280" fill="#171a1a" />
        <polygon points="280,0 360,90 320,240 240,160" fill="#1c2120" />
        <polygon points="0,270 160,220 220,380 120,490 0,540" fill="#1b201f" />
        <polygon points="160,220 330,230 300,390 220,380" fill="#212826" />
        <polygon points="0,520 130,480 200,600 290,660 0,700" fill="#151818" />
        <polygon points="130,480 310,380 320,580 200,600" fill="#1d2422" />
        <polygon points="200,600 340,570 380,700 0,700" fill="#181c1c" />

        {/* Left Stone Shelf / Ledge holding the egg */}
        <polygon points="90,110 270,85 295,145 115,160" fill="#28332e" stroke="#33423c" strokeWidth="1.5" />
        <polygon points="115,160 295,145 285,185 105,195" fill="#1d2622" />

        {/* Broken Dragon Egg Shell on Left Ledge */}
        <g transform="translate(185, 115)">
          {/* Inner blue magical aura */}
          <circle cx="0" cy="5" r="28" fill="url(#eggGlowGrad)" />
          {/* Lower cracked shell cup */}
          <path
            d="M -30 10 C -32 30 -18 45 0 45 C 18 45 32 30 30 10 L 22 18 L 14 6 L 6 18 L -3 5 L -12 18 L -20 8 Z"
            fill="#cbd5e1"
            stroke="#64748b"
            strokeWidth="2"
          />
          {/* Inner egg depth shadow */}
          <path
            d="M -24 14 C -22 28 -10 38 0 38 C 10 38 22 28 24 14 Z"
            fill="#0369a1"
            opacity="0.8"
          />
          {/* Glowing magical core */}
          <ellipse cx="0" cy="22" rx="10" ry="12" fill="#38bdf8" opacity="0.9" filter="drop-shadow(0 0 8px #38bdf8)" />
          {/* Detached cracked egg cap */}
          <path
            d="M 32 20 C 38 5 52 8 50 24 L 44 18 L 38 24 Z"
            fill="#94a3b8"
            stroke="#475569"
            strokeWidth="1.5"
          />
        </g>

        {/* Giant Prehistoric Bone Leaning on Left Rock Wall */}
        <g transform="translate(90, 240) rotate(-22)">
          {/* Upper condyle */}
          <circle cx="20" cy="15" r="14" fill="url(#boneGrad)" />
          <circle cx="42" cy="18" r="13" fill="url(#boneGrad)" />
          {/* Bone shaft */}
          <path
            d="M 23 26 L 27 125 L 37 125 L 39 28 Z"
            fill="url(#boneGrad)"
          />
          {/* Lower condyle */}
          <circle cx="23" cy="135" r="15" fill="url(#boneGrad)" />
          <circle cx="45" cy="138" r="14" fill="url(#boneGrad)" />
          {/* Moss patches on bone */}
          <path d="M 25 50 Q 32 60 26 75 Z" fill="#203026" />
          <path d="M 35 85 Q 40 95 33 110 Z" fill="#18251e" />
        </g>

        {/* Creepy glowing yellow-green predator eyes in dark left hollow */}
        <g transform="translate(75, 410)">
          <ellipse cx="0" cy="0" rx="3.5" ry="6" fill="#a3e635" filter="drop-shadow(0 0 5px #4ade80)" />
          <ellipse cx="14" cy="0" rx="3.5" ry="6" fill="#a3e635" filter="drop-shadow(0 0 5px #4ade80)" />
          <line x1="0" y1="-5" x2="0" y2="5" stroke="#052e16" strokeWidth="1.5" />
          <line x1="14" y1="-5" x2="14" y2="5" stroke="#052e16" strokeWidth="1.5" />
        </g>

        {/* ================= RIGHT FLANK: ROCK CLIFFS, SKELETON, SHROOMS ================= */}
        {/* Right Rock Facets */}
        <polygon points="920,0 1200,0 1200,280 1050,230 960,160" fill="#171a1a" />
        <polygon points="920,0 840,90 880,240 960,160" fill="#1c2120" />
        <polygon points="1200,270 1040,220 980,380 1080,490 1200,540" fill="#1b201f" />
        <polygon points="1040,220 870,230 900,390 980,380" fill="#212826" />
        <polygon points="1200,520 1070,480 1000,600 910,660 1200,700" fill="#151818" />
        <polygon points="1070,480 890,380 880,580 1000,600" fill="#1d2422" />
        <polygon points="1000,600 860,570 820,700 1200,700" fill="#181c1c" />

        {/* Massive Prehistoric Dragon Ribcage Skeleton (Bottom Right) */}
        <g transform="translate(930, 480)">
          {/* Curved Rib 1 */}
          <path
            d="M 180 160 C 195 70 145 15 70 30 C 85 55 130 85 150 160 Z"
            fill="url(#boneGrad)"
            stroke="#33393a"
            strokeWidth="1.5"
          />
          {/* Curved Rib 2 */}
          <path
            d="M 135 175 C 150 90 105 35 40 50 C 55 75 95 105 110 175 Z"
            fill="url(#boneGrad)"
            stroke="#33393a"
            strokeWidth="1.5"
          />
          {/* Curved Rib 3 */}
          <path
            d="M 95 185 C 105 105 70 55 10 70 C 25 90 65 120 75 185 Z"
            fill="url(#boneGrad)"
            stroke="#33393a"
            strokeWidth="1.5"
          />
          {/* Curved Rib 4 */}
          <path
            d="M 60 195 C 70 125 40 80 -15 95 C -2 112 35 140 42 195 Z"
            fill="url(#boneGrad)"
            stroke="#33393a"
            strokeWidth="1.5"
          />
          {/* Spine Vertebrae at ground level */}
          <ellipse cx="60" cy="195" rx="14" ry="7" fill="#42494A" />
          <ellipse cx="95" cy="188" rx="15" ry="8" fill="#42494A" />
          <ellipse cx="135" cy="178" rx="16" ry="8" fill="#42494A" />
          <ellipse cx="180" cy="165" rx="16" ry="8" fill="#42494A" />
          {/* Overgrown ivy crawling over the bones */}
          <path
            d="M 10 70 Q 30 110 15 150 T 45 190"
            fill="none"
            stroke="#1b2a22"
            strokeWidth="3"
          />
          <path d="M 22 95 C 15 88 12 98 18 104 Z" fill="#23352b" />
          <path d="M 28 140 C 35 135 38 145 30 148 Z" fill="#23352b" />
        </g>

        {/* Bioluminescent Jungle Mushrooms / Fungi */}
        <g transform="translate(1085, 620)">
          <path d="M 12 0 C 12 -22 40 -22 40 0 Z" fill="url(#shroomGlow)" filter="drop-shadow(0 0 8px #10b981)" />
          <path d="M 23 0 L 23 20 L 29 20 L 29 0 Z" fill="#cbd5e1" opacity="0.8" />
          <path d="M -8 8 C -8 -8 14 -8 14 8 Z" fill="#2dd4bf" filter="drop-shadow(0 0 6px #2dd4bf)" />
          <path d="M 1 8 L 1 22 L 5 22 L 5 8 Z" fill="#cbd5e1" opacity="0.8" />
          <path d="M 38 10 C 38 0 54 0 54 10 Z" fill="#34d399" filter="drop-shadow(0 0 5px #34d399)" />
          <path d="M 45 10 L 45 22 L 48 22 L 48 10 Z" fill="#cbd5e1" opacity="0.8" />
        </g>

        <g transform="translate(130, 520)">
          <path d="M 0 0 C 0 -16 22 -16 22 0 Z" fill="#2dd4bf" filter="drop-shadow(0 0 7px #2dd4bf)" />
          <path d="M 9 0 L 9 14 L 13 14 L 13 0 Z" fill="#cbd5e1" opacity="0.8" />
          <path d="M 18 6 C 18 -6 34 -6 34 6 Z" fill="#34d399" filter="drop-shadow(0 0 5px #34d399)" />
          <path d="M 24 6 L 24 16 L 27 16 L 27 6 Z" fill="#cbd5e1" opacity="0.8" />
        </g>

        {/* Glowing eyes in upper right canopy */}
        <g transform="translate(1110, 190)">
          <ellipse cx="0" cy="0" rx="3.5" ry="6" fill="#a3e635" filter="drop-shadow(0 0 5px #4ade80)" />
          <ellipse cx="14" cy="0" rx="3.5" ry="6" fill="#a3e635" filter="drop-shadow(0 0 5px #4ade80)" />
          <line x1="0" y1="-5" x2="0" y2="5" stroke="#052e16" strokeWidth="1.5" />
          <line x1="14" y1="-5" x2="14" y2="5" stroke="#052e16" strokeWidth="1.5" />
        </g>

        {/* ================= TOP JUNGLE CANOPY SILHOUETTES ================= */}
        <g fill="#161b1a" opacity="0.95">
          <path d="M 0 0 L 320 0 C 280 40 240 70 180 90 C 220 120 160 160 110 140 C 90 180 40 170 0 160 Z" />
          <path d="M 120 0 C 180 50 250 80 340 100 C 310 125 260 120 220 105 C 190 135 150 120 120 95 Z" fill="#1b2220" />
          <path d="M 200 0 C 250 40 330 60 410 70 C 370 85 320 80 290 65 Z" fill="#181f1d" />
        </g>

        <g fill="#161b1a" opacity="0.95">
          <path d="M 1200 0 L 880 0 C 920 40 960 70 1020 90 C 980 120 1040 160 1090 140 C 1110 180 1160 170 1200 160 Z" />
          <path d="M 1080 0 C 1020 50 950 80 860 100 C 890 125 940 120 980 105 C 1010 135 1050 120 1080 95 Z" fill="#1b2220" />
          <path d="M 1000 0 C 950 40 870 60 790 70 C 830 85 880 80 910 65 Z" fill="#181f1d" />
        </g>

        {/* ================= BOTTOM BRAMBLES & GNARLED ROOTS ================= */}
        <g fill="#141818" stroke="#101313" strokeWidth="1">
          <path d="M 0 700 Q 150 630 300 660 T 450 680 L 450 700 Z" />
          <path d="M 1200 700 Q 1050 630 900 660 T 750 680 L 750 700 Z" />
        </g>
      </svg>

      {/* 3. SCARY JUNGLE CREEPERS & HANGING VINES (SWAYING / MOVING) */}
      {/* Left Hanging Scary Jungle Vines */}
      <svg
        viewBox="0 0 160 440"
        className="absolute left-1 sm:left-6 top-2 w-20 sm:w-32 h-80 sm:h-[420px] opacity-70 text-[#25392e] overflow-visible animate-jungle-vine-left pointer-events-none"
      >
        <path
          d="M 30 0 Q 55 80 25 160 T 45 260 T 20 350 T 35 430"
          fill="none"
          stroke="#1a2b22"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 60 0 Q 20 100 50 200 T 30 320 T 55 410"
          fill="none"
          stroke="#23382c"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M 32 75 C 18 70 12 82 16 90 C 25 92 32 86 32 75 Z" fill="#22362a" />
        <path d="M 45 125 C 60 120 68 132 64 142 C 54 144 45 136 45 125 Z" fill="#22362a" />
        <path d="M 26 190 C 10 185 6 198 12 208 C 22 210 28 200 26 190 Z" fill="#18271e" />
        <path d="M 42 245 C 58 240 66 254 60 264 C 50 266 42 258 42 245 Z" fill="#22362a" />
        <path d="M 22 310 C 8 305 4 318 12 328 C 22 330 26 320 22 310 Z" fill="#18271e" />
        <path d="M 34 380 C 48 375 54 388 48 398 C 38 400 34 390 34 380 Z" fill="#18271e" />
        <path d="M 50 200 Q 75 220 65 240" fill="none" stroke="#1a2b22" strokeWidth="2" />
      </svg>

      {/* Right Hanging Scary Jungle Vines */}
      <svg
        viewBox="0 0 160 440"
        className="absolute right-1 sm:right-6 top-2 w-20 sm:w-32 h-80 sm:h-[420px] opacity-70 text-[#25392e] overflow-visible animate-jungle-vine-right pointer-events-none"
      >
        <path
          d="M 130 0 Q 105 80 135 160 T 115 260 T 140 350 T 125 430"
          fill="none"
          stroke="#1a2b22"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 100 0 Q 140 100 110 200 T 130 320 T 105 410"
          fill="none"
          stroke="#23382c"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M 128 75 C 142 70 148 82 144 90 C 135 92 128 86 128 75 Z" fill="#22362a" />
        <path d="M 115 125 C 100 120 92 132 96 142 C 106 144 115 136 115 125 Z" fill="#22362a" />
        <path d="M 134 190 C 150 185 154 198 148 208 C 138 210 132 200 134 190 Z" fill="#18271e" />
        <path d="M 118 245 C 102 240 94 254 100 264 C 110 266 118 258 118 245 Z" fill="#22362a" />
        <path d="M 138 310 C 152 305 156 318 148 328 C 138 330 134 320 138 310 Z" fill="#18271e" />
        <path d="M 110 200 Q 85 220 95 240" fill="none" stroke="#1a2b22" strokeWidth="2" />
      </svg>

      {/* 4. ROLLING EERIE JUNGLE MIST (MOVING, MERGING WITH #202323) */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[120%] h-44 bg-gradient-to-t from-[#202323] via-[#202323]/70 to-transparent blur-xl pointer-events-none animate-mist-drift" />

      {/* 5. FLOATING GLOWING JUNGLE SPORES / FIREFLIES (MOVING) */}
      <div className="absolute bottom-16 left-14 size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-spore-1 pointer-events-none" />
      <div className="absolute bottom-28 right-20 size-2.5 rounded-full bg-teal-300 shadow-[0_0_12px_#2dd4bf] animate-spore-2 pointer-events-none" />
      <div className="absolute bottom-40 left-32 size-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7] animate-spore-3 pointer-events-none" />
      <div className="absolute bottom-12 right-36 size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-spore-1 pointer-events-none" />
      <div className="absolute bottom-48 right-12 size-1.5 rounded-full bg-lime-300 shadow-[0_0_8px_#bef264] animate-spore-2 pointer-events-none" />
      <div className="absolute bottom-56 left-20 size-2 rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf] animate-spore-3 pointer-events-none" />
    </div>
  );
}

/** 
 * Stone Battlements / 3D Masonry Parapet Border at the top of the tower matching Stake Image 1 
 */
export function StoneParapet({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full flex flex-col items-center select-none", className)}>
      <svg
        viewBox="0 0 460 50"
        preserveAspectRatio="none"
        className="w-full h-11 sm:h-12 select-none"
      >
        <defs>
          <linearGradient id="spBlockTop" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6e8292" />
            <stop offset="100%" stopColor="#556675" />
          </linearGradient>
          <linearGradient id="spBlockFace" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#445462" />
            <stop offset="50%" stopColor="#374551" />
            <stop offset="100%" stopColor="#29343d" />
          </linearGradient>
        </defs>

        {/* 5 Distinct Chiseled 3D Masonry Blocks matching Stake Image 1 */}
        {/* Block 1 (Left Corner) */}
        <g>
          <polygon points="4,2 12,0 90,0 86,10 8,10" fill="url(#spBlockTop)" />
          <path d="M 8 10 L 86 10 L 86 46 L 4 46 L 4 14 Z" fill="url(#spBlockFace)" stroke="#1a232a" strokeWidth="1.5" />
        </g>

        {/* Block 2 (Left Mid - Left Claw resting block with crack) */}
        <g>
          <polygon points="90,0 180,0 176,10 86,10" fill="url(#spBlockTop)" />
          <rect x="86" y="10" width="90" height="36" fill="url(#spBlockFace)" stroke="#1a232a" strokeWidth="1.5" />
          {/* Carved stone crack */}
          <path d="M 120 12 L 126 22 L 122 32 L 129 42" stroke="#1d272f" strokeWidth="1.5" fill="none" />
          <path d="M 121 12 L 127 22 L 123 32 L 130 42" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
        </g>

        {/* Block 3 (Center - Dragon Neck Cradle) */}
        <g>
          <polygon points="180,0 280,0 276,10 176,10" fill="url(#spBlockTop)" />
          <rect x="176" y="10" width="100" height="36" fill="url(#spBlockFace)" stroke="#1a232a" strokeWidth="1.5" />
        </g>

        {/* Block 4 (Right Mid - Right Claw resting block with crack) */}
        <g>
          <polygon points="280,0 370,0 366,10 276,10" fill="url(#spBlockTop)" />
          <rect x="276" y="10" width="90" height="36" fill="url(#spBlockFace)" stroke="#1a232a" strokeWidth="1.5" />
          {/* Diagonal carved stone crack */}
          <path d="M 325 10 L 332 20 L 327 28 L 336 38" stroke="#1d272f" strokeWidth="1.5" fill="none" />
          <path d="M 326 10 L 333 20 L 328 28 L 337 38" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
        </g>

        {/* Block 5 (Right Corner with crack) */}
        <g>
          <polygon points="370,0 448,0 456,2 452,10 366,10" fill="url(#spBlockTop)" />
          <path d="M 366 10 L 452 10 L 456 14 L 456 46 L 366 46 Z" fill="url(#spBlockFace)" stroke="#1a232a" strokeWidth="1.5" />
          {/* Carved stone crack */}
          <path d="M 405 14 L 412 24 L 408 34" stroke="#1d272f" strokeWidth="1.5" fill="none" />
          <path d="M 406 14 L 413 24 L 409 34" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
        </g>

        {/* Bottom coping shadow rim */}
        <line x1="0" y1="46" x2="460" y2="46" stroke="#141c22" strokeWidth="2.5" />
      </svg>
      {children}
    </div>
  );
}

/**
 * Complete Master Dragon Parapet Header:
 * - Authentic 3D Chiseled Stone Parapet with bevels, mortar joints, and carved cracks
 * - Imposing perched Dragon Head with sweeping horns, dorsal spines, glowing eyes & fangs
 * - Scaly Left & Right Dragon Claws gripping the stone battlements (slams down with impact tremor when angry)
 * - Cascading Torrent of Dragon Fire Breath flowing down across the parapet and into the top of the pill on game loss
 */
export function DragonParapetHeader({
  glowing = false,
  mood = 'neutral',
  className,
}: {
  glowing?: boolean;
  mood?: 'neutral' | 'win' | 'lose';
  className?: string;
}) {
  const isAngry = mood === 'lose';

  return (
    <div className={cn("relative w-full flex flex-col items-center select-none overflow-visible -mt-2 sm:-mt-3", className)}>
      <div className="relative w-full overflow-visible">
        {/* Parapet blocks, Perched Dragon Head, Claws & Fire breath stream */}
        <svg
          viewBox="0 -10 460 152"
          className="w-full h-auto select-none overflow-visible pointer-events-none"
        >
          <defs>
            <linearGradient id="hdrParapetTop" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6e8292" />
              <stop offset="100%" stopColor="#556675" />
            </linearGradient>
            <linearGradient id="hdrParapetFace" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#445462" />
              <stop offset="50%" stopColor="#374551" />
              <stop offset="100%" stopColor="#29343d" />
            </linearGradient>

            <linearGradient id="clawScaleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#768a9b" />
              <stop offset="60%" stopColor="#506272" />
              <stop offset="100%" stopColor="#323f4a" />
            </linearGradient>

            <linearGradient id="fireStreamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="25%" stopColor="#67e8f9" />
              <stop offset="65%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            <radialGradient id="fireAmbientGlow" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="parapetWingMembrane" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4f5b5d" />
              <stop offset="50%" stopColor="#42494A" />
              <stop offset="100%" stopColor="#2e3536" />
            </linearGradient>

            <linearGradient id="parapetWingBone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#68777a" />
              <stop offset="50%" stopColor="#485355" />
              <stop offset="100%" stopColor="#283031" />
            </linearGradient>
          </defs>

          {/* ================= 0. DRAGON WINGS (EXTENDING FAR OUTSIDE TOWER ON LEFT & RIGHT, GRACEFULLY POSITIONED BELOW TOP) ================= */}
          <g id="dragonWingsLayer">
            {/* Left Wing - Arches gracefully and sweeps 85 units OUTSIDE the left stone wall */}
            <g
              className={isAngry ? "animate-wing-left-angry" : "animate-wing-left-hover"}
              style={{ transformOrigin: "210px 62px" }}
            >
              {/* Webbed Wing Membrane with 3 Scalloped Arcs */}
              <path
                d="M 210 62 C 180 44 145 28 115 28 C 55 35 -20 45 -85 58 C -70 74 -60 82 -40 88 C -20 92 2 96 25 96 C 65 96 105 92 145 88 L 210 62 Z"
                fill="url(#parapetWingMembrane)"
                stroke="#1c2122"
                strokeWidth="1.5"
              />

              {/* Radiating Finger Bone Struts */}
              <path d="M 115 28 Q 20 62 -40 88" fill="none" stroke="#252b2c" strokeWidth="2.5" />
              <path d="M 115 28 Q 65 68 25 96" fill="none" stroke="#252b2c" strokeWidth="2.5" />
              <path d="M 115 28 Q 130 65 145 88" fill="none" stroke="#252b2c" strokeWidth="2.5" />

              {/* Subtle bone highlights */}
              <path d="M 115 28 Q 20 62 -40 88" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />
              <path d="M 115 28 Q 65 68 25 96" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />
              <path d="M 115 28 Q 130 65 145 88" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />

              {/* Heavy Upper Arm Bone Ridge */}
              <path
                d="M 210 62 C 180 44 145 28 115 28 C 55 35 -20 45 -85 58"
                fill="none"
                stroke="url(#parapetWingBone)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M 205 58 C 176 42 143 26 115 26 C 56 33 -18 43 -83 56"
                fill="none"
                stroke="#76878a"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.75"
              />

              {/* Thumb Claw pointing upward at knuckle */}
              <polygon points="115,28 108,16 112,27" fill="#cbd5e1" stroke="#1c2122" strokeWidth="1" />
              {/* Wing Tip Claw pointing outward */}
              <polygon points="-85,58 -98,50 -92,63" fill="#cbd5e1" stroke="#1c2122" strokeWidth="1" />
            </g>

            {/* Right Wing - Arches gracefully and sweeps 85 units OUTSIDE the right stone wall */}
            <g
              className={isAngry ? "animate-wing-right-angry" : "animate-wing-right-hover"}
              style={{ transformOrigin: "250px 62px" }}
            >
              {/* Webbed Wing Membrane with 3 Scalloped Arcs */}
              <path
                d="M 250 62 C 280 44 315 28 345 28 C 405 35 480 45 545 58 C 530 74 520 82 500 88 C 480 92 458 96 435 96 C 395 96 355 92 315 88 L 250 62 Z"
                fill="url(#parapetWingMembrane)"
                stroke="#1c2122"
                strokeWidth="1.5"
              />

              {/* Radiating Finger Bone Struts */}
              <path d="M 345 28 Q 440 62 500 88" fill="none" stroke="#252b2c" strokeWidth="2.5" />
              <path d="M 345 28 Q 395 68 435 96" fill="none" stroke="#252b2c" strokeWidth="2.5" />
              <path d="M 345 28 Q 330 65 315 88" fill="none" stroke="#252b2c" strokeWidth="2.5" />

              {/* Subtle bone highlights */}
              <path d="M 345 28 Q 440 62 500 88" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />
              <path d="M 345 28 Q 395 68 435 96" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />
              <path d="M 345 28 Q 330 65 315 88" fill="none" stroke="#5d6b6d" strokeWidth="0.8" opacity="0.6" />

              {/* Heavy Upper Arm Bone Ridge */}
              <path
                d="M 250 62 C 280 44 315 28 345 28 C 405 35 480 45 545 58"
                fill="none"
                stroke="url(#parapetWingBone)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M 255 58 C 284 42 317 26 345 26 C 404 33 478 43 543 56"
                fill="none"
                stroke="#76878a"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.75"
              />

              {/* Thumb Claw pointing upward at knuckle */}
              <polygon points="345,28 352,16 348,27" fill="#cbd5e1" stroke="#1c2122" strokeWidth="1" />
              {/* Wing Tip Claw pointing outward */}
              <polygon points="545,58 558,50 552,63" fill="#cbd5e1" stroke="#1c2122" strokeWidth="1" />
            </g>
          </g>

          {/* ================= 1. STONE PARAPET 3D MASONRY BLOCKS ================= */}
          <g transform="translate(0, 72)">
            {/* Block 1 (Left Corner) */}
            <g>
              <polygon points="4,2 12,0 90,0 86,10 8,10" fill="url(#hdrParapetTop)" />
              <path d="M 8 10 L 86 10 L 86 48 L 4 48 L 4 14 Z" fill="url(#hdrParapetFace)" stroke="#1a232a" strokeWidth="1.5" />
            </g>

            {/* Block 2 (Left Mid - Left Claw resting block with crack) */}
            <g>
              <polygon points="90,0 180,0 176,10 86,10" fill="url(#hdrParapetTop)" />
              <rect x="86" y="10" width="90" height="38" fill="url(#hdrParapetFace)" stroke="#1a232a" strokeWidth="1.5" />
              <path d="M 120 12 L 126 22 L 122 32 L 129 42" stroke="#1d272f" strokeWidth="1.5" fill="none" />
              <path d="M 121 12 L 127 22 L 123 32 L 130 42" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
            </g>

            {/* Block 3 (Center - Dragon Neck Cradle) */}
            <g>
              <polygon points="180,0 280,0 276,10 176,10" fill="url(#hdrParapetTop)" />
              <rect x="176" y="10" width="100" height="38" fill="url(#hdrParapetFace)" stroke="#1a232a" strokeWidth="1.5" />
            </g>

            {/* Block 4 (Right Mid - Right Claw resting block with crack) */}
            <g>
              <polygon points="280,0 370,0 366,10 276,10" fill="url(#hdrParapetTop)" />
              <rect x="276" y="10" width="90" height="38" fill="url(#hdrParapetFace)" stroke="#1a232a" strokeWidth="1.5" />
              <path d="M 325 10 L 332 20 L 327 28 L 336 38" stroke="#1d272f" strokeWidth="1.5" fill="none" />
              <path d="M 326 10 L 333 20 L 328 28 L 337 38" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
            </g>

            {/* Block 5 (Right Corner with crack) */}
            <g>
              <polygon points="370,0 448,0 456,2 452,10 366,10" fill="url(#hdrParapetTop)" />
              <path d="M 366 10 L 452 10 L 456 14 L 456 48 L 366 48 Z" fill="url(#hdrParapetFace)" stroke="#1a232a" strokeWidth="1.5" />
              <path d="M 405 14 L 412 24 L 408 34" stroke="#1d272f" strokeWidth="1.5" fill="none" />
              <path d="M 406 14 L 413 24 L 409 34" stroke="#758999" strokeWidth="0.8" fill="none" opacity="0.6" />
            </g>

            {/* Bottom edge shadow separating parapet from tiles */}
            <line x1="0" y1="48" x2="460" y2="48" stroke="#141c22" strokeWidth="3" />
          </g>

          {/* ================= 2. THE DRAGON HEAD PERCHED ON CENTER BLOCK ================= */}
          <g transform="translate(230, 72)">
            <g
              className={isAngry ? "animate-head-angry-roar" : ""}
              style={{ transformBox: "fill-box", transformOrigin: "center bottom" }}
            >
              <DragonHeadGraphic glowing={glowing} mood={mood} />
            </g>
          </g>

          {/* ================= 3. LEFT DRAGON CLAW (GRIPPING BLOCK 2) ================= */}
          <g
            className={isAngry ? "animate-claw-left-angry" : ""}
            style={{ transformBox: "fill-box", transformOrigin: "center top" }}
          >
            {/* Scaled wrist & knuckles */}
            <path
              d="M 126 64 C 138 58 156 60 166 68 L 162 76 C 150 72 138 71 126 75 Z"
              fill="url(#clawScaleGrad)"
              stroke="#1a232a"
              strokeWidth="1.4"
            />
            {/* 3 Scaled Knuckle Arches */}
            <ellipse cx="134" cy="73" rx="5" ry="4" fill="#607383" stroke="#1a232a" strokeWidth="1" />
            <ellipse cx="146" cy="72" rx="6" ry="4.5" fill="#6e8293" stroke="#1a232a" strokeWidth="1" />
            <ellipse cx="158" cy="73" rx="5" ry="4" fill="#607383" stroke="#1a232a" strokeWidth="1" />

            {/* 3 Sharp Curved Ivory Talons Hooking Down over Parapet Face */}
            {/* Outer Talon */}
            <path
              d="M 131 74 C 133 79 133 87 131 92 C 128 89 127 82 129 75 Z"
              fill="#cbd5e1"
              stroke="#1a232a"
              strokeWidth="1.2"
            />
            {/* Middle Longest Talon */}
            <path
              d="M 143 73 C 146 80 147 91 144 98 C 141 94 139 84 141 74 Z"
              fill="#f1f5f9"
              stroke="#1a232a"
              strokeWidth="1.4"
            />
            {/* Inner Talon */}
            <path
              d="M 155 74 C 158 80 159 88 157 93 C 154 90 153 82 154 75 Z"
              fill="#cbd5e1"
              stroke="#1a232a"
              strokeWidth="1.2"
            />
          </g>

          {/* ================= 4. RIGHT DRAGON CLAW (GRIPPING BLOCK 4) ================= */}
          <g
            className={isAngry ? "animate-claw-right-angry" : ""}
            style={{ transformBox: "fill-box", transformOrigin: "center top" }}
          >
            {/* Scaled wrist & knuckles */}
            <path
              d="M 334 64 C 322 58 304 60 294 68 L 298 76 C 310 72 322 71 334 75 Z"
              fill="url(#clawScaleGrad)"
              stroke="#1a232a"
              strokeWidth="1.4"
            />
            {/* 3 Scaled Knuckle Arches */}
            <ellipse cx="326" cy="73" rx="5" ry="4" fill="#607383" stroke="#1a232a" strokeWidth="1" />
            <ellipse cx="314" cy="72" rx="6" ry="4.5" fill="#6e8293" stroke="#1a232a" strokeWidth="1" />
            <ellipse cx="302" cy="73" rx="5" ry="4" fill="#607383" stroke="#1a232a" strokeWidth="1" />

            {/* 3 Sharp Curved Ivory Talons Hooking Down over Parapet Face */}
            {/* Outer Talon */}
            <path
              d="M 329 74 C 327 79 327 87 329 92 C 332 89 333 82 331 75 Z"
              fill="#cbd5e1"
              stroke="#1a232a"
              strokeWidth="1.2"
            />
            {/* Middle Longest Talon */}
            <path
              d="M 317 73 C 314 80 313 91 316 98 C 319 94 321 84 319 74 Z"
              fill="#f1f5f9"
              stroke="#1a232a"
              strokeWidth="1.4"
            />
            {/* Inner Talon */}
            <path
              d="M 305 74 C 302 80 301 88 303 93 C 306 90 307 82 306 75 Z"
              fill="#cbd5e1"
              stroke="#1a232a"
              strokeWidth="1.2"
            />
          </g>

          {/* ================= 5. TORRENT OF DRAGON FIRE BREATH STREAM (ON LOSS) ================= */}
          {isAngry && (
            <g
              className="animate-dragon-fire"
              style={{ transformBox: "fill-box", transformOrigin: "center top" }}
            >
              {/* Ambient radial glow lighting up parapet & pill */}
              <ellipse cx="230" cy="115" rx="90" ry="55" fill="url(#fireAmbientGlow)" />

              {/* Outer Licking Blue Fire Tongues */}
              <path
                d="M 224 78 Q 185 102 170 142 Q 200 135 216 112 Z"
                fill="#38bdf8"
                opacity="0.8"
                filter="drop-shadow(0 0 10px #38bdf8)"
              />
              <path
                d="M 236 78 Q 275 102 290 142 Q 260 135 244 112 Z"
                fill="#38bdf8"
                opacity="0.8"
                filter="drop-shadow(0 0 10px #38bdf8)"
              />

              {/* Main Cascading Plasma Stream pouring down over parapet and into top rows of pill */}
              <path
                d="M 223 76 C 205 100 190 128 178 145 C 230 162 230 162 282 145 C 270 128 255 100 237 76 Z"
                fill="url(#fireStreamGrad)"
                filter="drop-shadow(0 0 18px #38bdf8)"
              />

              {/* Inner White-Hot Core Laser Streak */}
              <path
                d="M 227 76 C 224 95 218 122 214 140 C 230 148 230 148 246 140 C 242 122 236 95 233 76 Z"
                fill="#ffffff"
                opacity="0.95"
                className="animate-pulse"
              />

              {/* Flying Blue & White Fire Embers Cascading Down into Pill */}
              <circle cx="216" cy="88" r="2.5" fill="#e0f2fe" className="animate-dragon-ember-1" />
              <circle cx="244" cy="94" r="3" fill="#67e8f9" className="animate-dragon-ember-2" />
              <circle cx="230" cy="110" r="2.2" fill="#ffffff" className="animate-dragon-ember-3" />
              <circle cx="204" cy="125" r="2.8" fill="#38bdf8" className="animate-dragon-ember-4" />
              <circle cx="256" cy="130" r="2.5" fill="#67e8f9" className="animate-dragon-ember-5" />
              <circle cx="225" cy="138" r="3.2" fill="#ffffff" className="animate-dragon-ember-1" />
              <circle cx="238" cy="142" r="2" fill="#38bdf8" className="animate-dragon-ember-3" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
