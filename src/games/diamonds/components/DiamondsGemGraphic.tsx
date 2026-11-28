import { memo } from 'react';
import type { DiamondColor } from '../types';
import { COLOR_CONFIG } from '../utils/diamonds';

interface DiamondsGemGraphicProps {
  color: DiamondColor;
  size?: number | string;
  isWinning?: boolean;
  dim?: boolean;
  animate?: boolean;
  className?: string;
}

/**
 * Stake Originals Faceted 3D Gem Graphic
 * Renders the authentic geometric cut specific to each color:
 * - Yellow: Pear / Teardrop cut
 * - Pink: Vertical Hexagon cut
 * - Green: Octagon / Cushion cut
 * - Red: Heart cut
 * - Cyan: Rhombus / Kite Diamond cut
 * - Purple: Trillion / Circular brilliant cut
 * - Blue: Emerald / Radiant Rectangle cut
 */
export const DiamondsGemGraphic = memo(function DiamondsGemGraphic({
  color,
  size,
  isWinning = false,
  dim = false,
  animate = false,
  className = '',
}: DiamondsGemGraphicProps) {
  const cfg = COLOR_CONFIG[color] ?? COLOR_CONFIG.cyan;
  const shape = cfg.shape;

  const isSmall = typeof size === 'number' && size <= 32;

  const inlineSizeStyle =
    size !== undefined
      ? {
          width: typeof size === 'number' ? `${size}px` : size,
          height: typeof size === 'number' ? `${size}px` : size,
        }
      : undefined;

  return (
    <div
      style={inlineSizeStyle}
      className={`relative flex items-center justify-center select-none transition-all duration-300 ${
        dim ? 'opacity-35 grayscale-[20%]' : 'opacity-100'
      } ${isWinning && !isSmall ? 'scale-105' : ''} ${
        size === undefined && !className.includes('w-') ? 'w-24 h-24' : ''
      } ${className}`}
    >
      {/* Outer ambient colored aura glow: ONLY when winning / matched, with small refined glow */}
      {isWinning && !dim && (
        <div
          style={{
            backgroundColor: cfg.glow,
            boxShadow: isSmall
              ? `0 0 6px 1px ${cfg.glow}`
              : `0 0 12px 2px ${cfg.glow}, 0 0 18px ${cfg.hex}`,
          }}
          className={`absolute ${
            isSmall ? 'inset-0.5 blur-[2px]' : 'inset-2 blur-[5px]'
          } rounded-full transition-opacity duration-300 pointer-events-none opacity-80 animate-pulse`}
        />
      )}

      {/* SVG Gem Rendering */}
      <svg
        viewBox="0 0 100 100"
        className={`relative z-10 w-full h-full ${
          isSmall
            ? 'drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]'
            : 'drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]'
        } ${animate ? 'animate-[bounce_0.6s_ease-out]' : ''}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`grad-light-${color}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="60%" stopColor={cfg.lightHex} />
            <stop offset="100%" stopColor={cfg.hex} />
          </linearGradient>

          <linearGradient id={`grad-mid-${color}`} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor={cfg.lightHex} />
            <stop offset="50%" stopColor={cfg.hex} />
            <stop offset="100%" stopColor={cfg.darkHex} />
          </linearGradient>

          <linearGradient id={`grad-dark-${color}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={cfg.darkHex} />
            <stop offset="70%" stopColor={cfg.hex} />
            <stop offset="100%" stopColor={cfg.lightHex} />
          </linearGradient>

          {/* Sparkle star filter */}
          <linearGradient id="white-glint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* ==============================================================
            1. YELLOW: PEAR / TEARDROP CUT (matching Stake screenshot)
            Point at top (50, 12), widening downwards with rounded bottom
            ============================================================== */}
        {shape === 'pear' && (
          <g>
            {/* Outer Drop Body */}
            <path
              d="M 50 12 L 84 62 C 84 78, 68 88, 50 88 C 32 88, 16 78, 16 62 Z"
              fill={cfg.darkHex}
            />
            {/* Left Upper Facet */}
            <path
              d="M 50 12 L 16 62 L 34 50 Z"
              fill={`url(#grad-dark-${color})`}
            />
            {/* Right Upper Facet */}
            <path
              d="M 50 12 L 84 62 L 66 50 Z"
              fill={`url(#grad-mid-${color})`}
            />
            {/* Center Upper Kite Facet */}
            <polygon
              points="50,12 66,50 50,72 34,50"
              fill={`url(#grad-light-${color})`}
            />
            {/* Bottom-left lower facet */}
            <path
              d="M 16 62 L 34 50 L 50 72 L 36 84 C 26 80, 18 72, 16 62 Z"
              fill={cfg.darkHex}
              opacity="0.85"
            />
            {/* Bottom-right lower facet */}
            <path
              d="M 84 62 L 66 50 L 50 72 L 64 84 C 74 80, 82 72, 84 62 Z"
              fill={cfg.hex}
            />
            {/* Bottom-center triangle facet */}
            <polygon
              points="50,72 64,84 50,88 36,84"
              fill={cfg.lightHex}
            />
            {/* White Specular Glint Star */}
            <polygon points="26,46 30,48 34,46 30,44" fill="#ffffff" />
            <polygon points="30,40 30,52 30,46 30,46" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="24,46 36,46 30,46 30,46" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="30" cy="46" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            2. PINK: VERTICAL HEXAGON CUT (matching Stake screenshot)
            Flat top/bottom, 2 vertical sides, 4 chamfered corners
            ============================================================== */}
        {shape === 'hexagon' && (
          <g>
            {/* Outer Hexagon Silhouette */}
            <polygon
              points="34,16 66,16 84,36 84,66 66,86 34,86 16,66 16,36"
              fill={cfg.darkHex}
            />
            {/* Bevel Chamfers */}
            {/* Top Bevel */}
            <polygon points="34,16 66,16 62,26 38,26" fill={`url(#grad-light-${color})`} />
            {/* Top-Right Bevel */}
            <polygon points="66,16 84,36 74,42 62,26" fill={cfg.hex} />
            {/* Right Bevel */}
            <polygon points="84,36 84,66 74,62 74,42" fill={cfg.darkHex} />
            {/* Bottom-Right Bevel */}
            <polygon points="84,66 66,86 62,76 74,62" fill={cfg.darkHex} opacity="0.9" />
            {/* Bottom Bevel */}
            <polygon points="66,86 34,86 38,76 62,76" fill={cfg.darkHex} />
            {/* Bottom-Left Bevel */}
            <polygon points="34,86 16,66 26,62 38,76" fill={`url(#grad-dark-${color})`} />
            {/* Left Bevel */}
            <polygon points="16,66 16,36 26,42 26,62" fill={`url(#grad-mid-${color})`} />
            {/* Top-Left Bevel */}
            <polygon points="16,36 34,16 38,26 26,42" fill={`url(#grad-light-${color})`} />

            {/* Large Center Hexagonal Table Facet */}
            <polygon
              points="38,26 62,26 74,42 74,62 62,76 38,76 26,62 26,42"
              fill={`url(#grad-light-${color})`}
            />

            {/* Specular White Star Glint on Top-Left Corner */}
            <line x1="28" y1="36" x2="28" y2="48" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="22" y1="42" x2="34" y2="42" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="28" cy="42" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            3. GREEN: OCTAGON / CUSHION CUT (matching Stake screenshot)
            8-sided symmetrical octagon with center diamond/table
            ============================================================== */}
        {shape === 'octagon' && (
          <g>
            {/* Outer Octagon Silhouette */}
            <polygon
              points="32,14 68,14 86,32 86,68 68,86 32,86 14,68 14,32"
              fill={cfg.darkHex}
            />
            {/* 8 Outer Trapezoid Chamfers */}
            {/* Top Chamfer */}
            <polygon points="32,14 68,14 62,24 38,24" fill={`url(#grad-light-${color})`} />
            {/* Top-Right Chamfer */}
            <polygon points="68,14 86,32 76,38 62,24" fill={cfg.lightHex} />
            {/* Right Chamfer */}
            <polygon points="86,32 86,68 76,62 76,38" fill={cfg.hex} />
            {/* Bottom-Right Chamfer */}
            <polygon points="86,68 68,86 62,76 76,62" fill={cfg.darkHex} />
            {/* Bottom Chamfer */}
            <polygon points="68,86 32,86 38,76 62,76" fill={cfg.darkHex} opacity="0.9" />
            {/* Bottom-Left Chamfer */}
            <polygon points="32,86 14,68 24,62 38,76" fill={cfg.darkHex} />
            {/* Left Chamfer */}
            <polygon points="14,68 14,32 24,38 24,62" fill={`url(#grad-mid-${color})`} />
            {/* Top-Left Chamfer */}
            <polygon points="14,32 32,14 38,24 24,38" fill={`url(#grad-light-${color})`} />

            {/* Inner Octagonal Table */}
            <polygon
              points="38,24 62,24 76,38 76,62 62,76 38,76 24,62 24,38"
              fill={cfg.hex}
            />

            {/* Center Diamond Inner Table */}
            <polygon
              points="50,32 68,50 50,68 32,50"
              fill={`url(#grad-light-${color})`}
            />

            {/* Specular White Star Glint on Upper-Right Table Corner */}
            <line x1="72" y1="44" x2="72" y2="54" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="67" y1="49" x2="77" y2="49" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="72" cy="49" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            4. RED: HEART CUT
            Heart with top cleft and bottom tapered point
            ============================================================== */}
        {shape === 'heart' && (
          <g>
            <path
              d="M 50 30 C 44 14, 18 14, 16 38 C 14 58, 38 74, 50 88 C 62 74, 86 58, 84 38 C 82 14, 56 14, 50 30 Z"
              fill={cfg.darkHex}
            />
            {/* Left lobe highlight */}
            <path
              d="M 50 30 C 44 14, 18 14, 16 38 C 16 48, 26 58, 50 72 Z"
              fill={`url(#grad-light-${color})`}
            />
            {/* Right lobe facet */}
            <path
              d="M 50 30 C 56 14, 82 14, 84 38 C 84 48, 74 58, 50 72 Z"
              fill={`url(#grad-mid-${color})`}
            />
            {/* Center lower facet to tip */}
            <polygon points="50,42 62,60 50,86 38,60" fill={cfg.lightHex} />
            {/* Specular Glint on Left Lobe */}
            <line x1="26" y1="24" x2="26" y2="34" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="21" y1="29" x2="31" y2="29" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="26" cy="29" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            5. CYAN: RHOMBUS / KITE DIAMOND CUT
            Classic 4-point diamond with facets
            ============================================================== */}
        {shape === 'rhombus' && (
          <g>
            <polygon points="50,12 86,50 50,88 14,50" fill={cfg.darkHex} />
            {/* Top-Left facet */}
            <polygon points="50,12 14,50 32,50 50,32" fill={`url(#grad-light-${color})`} />
            {/* Top-Right facet */}
            <polygon points="50,12 86,50 68,50 50,32" fill={cfg.hex} />
            {/* Center Diamond Table */}
            <polygon points="50,32 68,50 50,68 32,50" fill={`url(#grad-light-${color})`} />
            {/* Bottom-Left facet */}
            <polygon points="14,50 50,88 50,68 32,50" fill={`url(#grad-dark-${color})`} />
            {/* Bottom-Right facet */}
            <polygon points="86,50 50,88 50,68 68,50" fill={cfg.darkHex} />
            {/* Glint Star */}
            <line x1="50" y1="26" x2="50" y2="38" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="44" y1="32" x2="56" y2="32" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="50" cy="32" r="1.5" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            6. PURPLE: CIRCULAR BRILLIANT CUT DIAMOND
            Classic round diamond cut with 8-fold symmetric facets,
            central octagonal table, kite bezel facets, and sparkling glints
            ============================================================== */}
        {shape === 'trillion' && (
          <g>
            {/* Outer Circular Base */}
            <circle cx="50" cy="50" r="38" fill={cfg.darkHex} />

            {/* 8 Outer Girdle Triangular Facets */}
            <polygon points="50,12 77,23 60,25" fill={cfg.lightHex} />
            <polygon points="77,23 88,50 75,40" fill={cfg.hex} />
            <polygon points="88,50 77,77 75,60" fill={cfg.darkHex} />
            <polygon points="77,77 50,88 60,75" fill={cfg.darkHex} opacity="0.9" />
            <polygon points="50,88 23,77 40,75" fill={cfg.darkHex} />
            <polygon points="23,77 12,50 25,60" fill={`url(#grad-dark-${color})`} />
            <polygon points="12,50 23,23 25,40" fill={`url(#grad-mid-${color})`} />
            <polygon points="23,23 50,12 40,25" fill={`url(#grad-light-${color})`} />

            {/* 8 Kite / Bezel Facets */}
            <polygon points="50,12 60,25 50,31 40,25" fill={`url(#grad-light-${color})`} />
            <polygon points="77,23 75,40 63,37 60,25" fill={cfg.lightHex} />
            <polygon points="88,50 75,60 69,50 75,40" fill={cfg.hex} />
            <polygon points="77,77 60,75 63,63 75,60" fill={cfg.darkHex} />
            <polygon points="50,88 40,75 50,69 60,75" fill={cfg.darkHex} opacity="0.85" />
            <polygon points="23,77 25,60 37,63 40,75" fill={`url(#grad-dark-${color})`} />
            <polygon points="12,50 25,40 31,50 25,60" fill={`url(#grad-mid-${color})`} />
            <polygon points="23,23 40,25 37,37 25,40" fill={`url(#grad-light-${color})`} />

            {/* 8 Star Facets */}
            <polygon points="60,25 63,37 50,31" fill={cfg.lightHex} />
            <polygon points="75,40 69,50 63,37" fill={cfg.hex} />
            <polygon points="75,60 63,63 69,50" fill={cfg.darkHex} />
            <polygon points="60,75 50,69 63,63" fill={cfg.darkHex} />
            <polygon points="40,75 37,63 50,69" fill={`url(#grad-dark-${color})`} />
            <polygon points="25,60 31,50 37,63" fill={`url(#grad-dark-${color})`} />
            <polygon points="25,40 37,37 31,50" fill={`url(#grad-mid-${color})`} />
            <polygon points="40,25 50,31 37,37" fill={`url(#grad-light-${color})`} />

            {/* Central Octagonal Table Facet */}
            <polygon
              points="50,31 63,37 69,50 63,63 50,69 37,63 31,50 37,37"
              fill={`url(#grad-light-${color})`}
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="0.8"
            />

            {/* Inner Center Star Reflection */}
            <polygon
              points="50,38 54,46 62,50 54,54 50,62 46,54 38,50 46,46"
              fill={`url(#grad-mid-${color})`}
              opacity="0.85"
            />

            {/* Outer Rim Bevel Highlight */}
            <circle
              cx="50"
              cy="50"
              r="38"
              stroke="rgba(255, 255, 255, 0.3)"
              strokeWidth="1"
              fill="none"
            />

            {/* Secondary Micro Sparkle */}
            <line x1="60" y1="21" x2="60" y2="29" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="56" y1="25" x2="64" y2="25" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="60" cy="25" r="1" fill="#ffffff" />
          </g>
        )}

        {/* ==============================================================
            7. BLUE: EMERALD / RADIANT RECTANGLE CUT
            Step-cut rectangle with chamfered corners
            ============================================================== */}
        {shape === 'emerald' && (
          <g>
            <polygon
              points="26,18 74,18 86,30 86,70 74,82 26,82 14,70 14,30"
              fill={cfg.darkHex}
            />
            {/* Outer Step Bevels */}
            <polygon points="26,18 74,18 66,28 34,28" fill={`url(#grad-light-${color})`} />
            <polygon points="74,18 86,30 76,38 66,28" fill={cfg.lightHex} />
            <polygon points="86,30 86,70 76,62 76,38" fill={cfg.hex} />
            <polygon points="86,70 74,82 66,72 76,62" fill={cfg.darkHex} />
            <polygon points="74,82 26,82 34,72 66,72" fill={cfg.darkHex} opacity="0.9" />
            <polygon points="26,82 14,70 24,62 34,72" fill={cfg.darkHex} />
            <polygon points="14,70 14,30 24,38 24,62" fill={`url(#grad-mid-${color})`} />
            <polygon points="14,30 26,18 34,28 24,38" fill={`url(#grad-light-${color})`} />

            {/* Center Emerald Table */}
            <polygon
              points="34,28 66,28 76,38 76,62 66,72 34,72 24,62 24,38"
              fill={`url(#grad-light-${color})`}
            />

            {/* Specular White Glint on Top-Right Chamfer */}
            <line x1="76" y1="28" x2="76" y2="38" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="71" y1="33" x2="81" y2="33" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="76" cy="33" r="1.5" fill="#ffffff" />
          </g>
        )}
      </svg>
    </div>
  );
});

/**
 * Mini Silhouette Icon for Paytable Rows (matching Stake screenshot)
 */
export const MiniGemIcon = memo(function MiniGemIcon({
  color,
  size = 18,
  active = false,
  dim = false,
}: {
  color?: DiamondColor;
  size?: number;
  active?: boolean;
  dim?: boolean;
}) {
  const cfg = color ? COLOR_CONFIG[color] : undefined;
  const shape = cfg?.shape;

  const fill = active && cfg ? cfg.hex : dim ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.2)';
  const stroke = active && cfg ? cfg.lightHex : dim ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.3)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={stroke}
      strokeWidth={active ? '1' : '0.8'}
      className="inline-block transition-colors"
    >
      {shape === 'pear' ? (
        <path d="M 12 3 L 20 15 C 20 19, 16 21, 12 21 C 8 21, 4 19, 4 15 Z" />
      ) : shape === 'hexagon' ? (
        <polygon points="8,3 16,3 21,8 21,16 16,21 8,21 3,16 3,8" />
      ) : shape === 'octagon' ? (
        <polygon points="7,3 17,3 21,7 21,17 17,21 7,21 3,17 3,7" />
      ) : shape === 'heart' ? (
        <path d="M 12 7 C 10 3, 4 3, 3 8 C 3 13, 9 17, 12 21 C 15 17, 21 13, 21 8 C 20 3, 14 3, 12 7 Z" />
      ) : shape === 'trillion' ? (
        <g>
          <circle cx="12" cy="12" r="9" />
          <polygon points="12,5 17,7 19,12 17,17 12,19 7,17 5,12 7,7" />
          <polygon points="12,8 15,12 12,16 9,12" />
        </g>
      ) : shape === 'emerald' ? (
        <polygon points="6,4 18,4 21,7 21,17 18,20 6,20 3,17 3,7" />
      ) : (
        /* Default Rhombus Diamond */
        <polygon points="12,3 21,12 12,21 3,12" />
      )}
    </svg>
  );
});
