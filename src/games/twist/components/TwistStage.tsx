import { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTwistStore } from '../store/twistStore';
import { getRingMultiplier, getSymbolStepMultiplier, TWIST_RINGS } from '../utils/twist';
import type { TwistSymbol } from '../types';
import { formatMoney, formatMultiplier, StageResultToast, StageStatus } from '../../core';

interface RingConfig {
  id: 'emerald' | 'amber' | 'amethyst';
  rIn: number;
  rOut: number;
  rMid: number;
  activeColor: string;
  glowColor: string;
  trackBg: string;
  tiers: readonly number[];
  labels: readonly string[];
  sectors: number;
  sectorSpan: number;
}

const RINGS_CONFIG: RingConfig[] = [
  {
    id: 'amethyst',
    rIn: 184,
    rOut: 236,
    rMid: 210,
    activeColor: '#b388ff',
    glowColor: 'rgba(179, 136, 255, 0.85)',
    trackBg: '#42494a',
    tiers: TWIST_RINGS.amethyst.tiers,
    labels: TWIST_RINGS.amethyst.labels,
    sectors: 8,
    sectorSpan: 328 / 8, // 41 deg
  },
  {
    id: 'amber',
    rIn: 130,
    rOut: 178,
    rMid: 154,
    activeColor: '#ff8f00',
    glowColor: 'rgba(255, 143, 0, 0.85)',
    trackBg: '#42494a',
    tiers: TWIST_RINGS.amber.tiers,
    labels: TWIST_RINGS.amber.labels,
    sectors: 6,
    sectorSpan: 328 / 6, // 54.67 deg
  },
  {
    id: 'emerald',
    rIn: 80,
    rOut: 124,
    rMid: 102,
    activeColor: '#00e575',
    glowColor: 'rgba(0, 229, 117, 0.85)',
    trackBg: '#42494a',
    tiers: TWIST_RINGS.emerald.tiers,
    labels: TWIST_RINGS.emerald.labels,
    sectors: 4,
    sectorSpan: 328 / 4, // 82 deg
  },
];

const START_ANGLE = -74; // Degrees (just clockwise of 12 o'clock badges)
const CENTER_X = 250;
const CENTER_Y = 250;
const CHEV_DEG = 4.5; // Forward chevron arrow degrees at rMid

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polar(r: number, angleDeg: number) {
  const rad = degToRad(angleDeg);
  return {
    x: CENTER_X + r * Math.cos(rad),
    y: CENTER_Y + r * Math.sin(rad),
  };
}

/**
 * Clean chevron sector path:
 * Outer radius is a pure circular arc.
 * Inner radius is a pure circular arc.
 * Left/Start and Right/End boundaries are '>' chevron angles.
 */
function getChevronSectorPath(
  rIn: number,
  rOut: number,
  rMid: number,
  segIdx: number,
  totalSectors: number,
  startAngle: number,
  span: number,
): string {
  const thetaStart = startAngle + segIdx * span;
  const thetaEnd = thetaStart + span;

  // Start boundary: if first segment (at 12 o'clock), start edge is flat radial under badges
  const pStartIn =
    segIdx === 0
      ? polar(rIn, thetaStart)
      : polar(rIn, thetaStart - CHEV_DEG / 2);
  const pStartMid =
    segIdx === 0 ? null : polar(rMid, thetaStart + CHEV_DEG / 2);
  const pStartOut =
    segIdx === 0
      ? polar(rOut, thetaStart)
      : polar(rOut, thetaStart - CHEV_DEG / 2);

  // End boundary: arrow pointing forward (clockwise)
  const isLastSeg = segIdx === totalSectors - 1;
  const pEndOut =
    isLastSeg ? polar(rOut, thetaEnd) : polar(rOut, thetaEnd - CHEV_DEG / 2);
  const pEndMid =
    isLastSeg ? null : polar(rMid, thetaEnd + CHEV_DEG / 2);
  const pEndIn =
    isLastSeg ? polar(rIn, thetaEnd) : polar(rIn, thetaEnd - CHEV_DEG / 2);

  const largeArc = span > 180 ? 1 : 0;

  if (segIdx === 0) {
    return `M ${pStartIn.x} ${pStartIn.y}
            L ${pStartOut.x} ${pStartOut.y}
            A ${rOut} ${rOut} 0 ${largeArc} 1 ${pEndOut.x} ${pEndOut.y}
            ${pEndMid ? `L ${pEndMid.x} ${pEndMid.y}` : ''}
            L ${pEndIn.x} ${pEndIn.y}
            A ${rIn} ${rIn} 0 ${largeArc} 0 ${pStartIn.x} ${pStartIn.y} Z`;
  }

  return `M ${pStartIn.x} ${pStartIn.y}
          L ${pStartMid!.x} ${pStartMid!.y}
          L ${pStartOut.x} ${pStartOut.y}
          A ${rOut} ${rOut} 0 ${largeArc} 1 ${pEndOut.x} ${pEndOut.y}
          ${pEndMid ? `L ${pEndMid.x} ${pEndMid.y}` : ''}
          L ${pEndIn.x} ${pEndIn.y}
          A ${rIn} ${rIn} 0 ${largeArc} 0 ${pStartIn.x} ${pStartIn.y} Z`;
}

/**
 * Calculate right-side-up rotation angle for text along arc
 */
function getTextTransform(rMid: number, midAngle: number) {
  const pt = polar(rMid, midAngle);
  let rot = midAngle + 90;
  while (rot > 180) rot -= 360;
  while (rot < -180) rot += 360;

  // Keep all text right-side-up (never upside-down)
  if (rot > 90) rot -= 180;
  if (rot < -90) rot += 180;

  return { pt, rot };
}

const ALL_SYMBOLS: TwistSymbol[] = ['emerald', 'amber', 'amethyst', 'dark_gem', 'neutral'];

const SKULL_PATHS = {
  p1: "M6155 12334 c-27 -2 -120 -8 -205 -14 -955 -67 -1847 -322 -2408 -689 -440 -289 -824 -730 -1067 -1226 -318 -649 -390 -1284 -236 -2060 122 -612 400 -1200 743 -1570 l65 -70 -39 -200 c-37 -189 -39 -211 -41 -400 -2 -223 10 -329 54 -513 51 -212 135 -388 245 -518 l53 -63 -192 93 c-691 334 -1042 518 -1105 579 -65 62 -110 133 -202 317 -99 198 -142 263 -235 355 -127 127 -289 217 -443 245 -117 21 -236 -18 -329 -110 -149 -146 -206 -320 -234 -711 l-12 -170 -116 -102 c-333 -293 -466 -499 -448 -695 21 -224 219 -368 587 -428 134 -22 261 -17 484 17 166 26 221 30 316 27 l115 -5 350 -165 c599 -283 926 -439 1335 -638 217 -105 478 -232 580 -281 l185 -90 -2 -111 -2 -111 -158 -84 c-540 -287 -928 -477 -1283 -627 -246 -105 -296 -122 -398 -136 -99 -13 -132 -9 -322 38 -133 34 -157 37 -290 37 -153 0 -240 -14 -391 -61 -93 -29 -154 -74 -212 -157 -69 -97 -91 -164 -90 -277 1 -191 48 -265 353 -554 121 -115 220 -212 220 -215 0 -3 7 -42 14 -86 8 -44 24 -177 36 -295 24 -248 41 -309 110 -413 52 -77 116 -132 195 -168 41 -19 68 -23 150 -23 117 0 191 24 301 96 107 70 287 289 417 506 58 98 132 215 165 261 l60 84 778 413 779 413 50 -57 c286 -328 503 -479 847 -591 375 -123 644 -161 1122 -161 293 0 430 9 629 41 320 51 690 186 909 332 121 80 293 232 388 342 50 57 89 94 97 91 7 -3 352 -181 766 -396 l752 -390 68 -71 c86 -88 137 -168 219 -339 80 -167 130 -235 250 -340 259 -228 434 -285 615 -201 87 41 171 127 217 223 67 141 96 278 121 572 9 106 20 185 28 194 6 8 88 80 180 160 313 269 407 413 394 602 -6 95 -37 161 -115 242 -90 94 -181 142 -367 193 -186 50 -365 49 -574 -5 -261 -68 -280 -64 -771 164 -206 95 -597 276 -868 401 l-492 228 2 125 3 126 475 223 c1483 699 1940 913 1985 928 28 9 88 19 135 22 74 4 105 0 239 -31 173 -41 252 -46 466 -26 154 14 255 38 350 84 135 64 222 157 266 284 25 73 35 185 20 238 -22 82 -210 313 -425 521 l-136 133 0 69 c0 166 -61 470 -129 647 -43 112 -114 190 -219 241 -73 37 -80 38 -176 37 -85 0 -112 -4 -169 -27 -93 -36 -185 -98 -302 -203 -124 -112 -182 -196 -265 -386 -74 -171 -129 -263 -204 -341 -50 -52 -77 -68 -268 -161 -117 -57 -383 -187 -591 -290 l-378 -185 39 47 c92 111 155 229 207 385 72 216 100 431 92 692 -5 158 -11 206 -50 397 l-43 217 39 38 c60 58 215 241 279 329 317 442 493 915 549 1479 24 237 2 682 -46 940 -150 804 -573 1487 -1245 2007 -116 90 -205 146 -335 211 -476 238 -1303 461 -1975 532 -137 14 -766 28 -885 19z m900 -338 c718 -89 1562 -333 1940 -561 181 -110 494 -389 661 -590 385 -462 600 -981 664 -1600 17 -166 15 -526 -4 -680 -53 -418 -189 -793 -410 -1130 -72 -109 -194 -270 -201 -263 -2 2 -11 77 -20 168 -21 194 -16 492 9 632 9 47 48 178 86 290 39 111 82 248 96 303 53 215 70 665 30 810 -24 89 -80 196 -133 255 l-46 51 -99 -98 c-125 -123 -127 -127 -94 -162 68 -71 89 -199 75 -446 -16 -272 -22 -297 -137 -640 -85 -250 -97 -307 -113 -533 -10 -136 -10 -211 -1 -350 17 -261 38 -395 147 -947 43 -219 46 -238 45 -401 0 -293 -43 -499 -147 -697 -90 -170 -214 -246 -648 -396 -99 -35 -229 -87 -290 -116 -110 -53 -301 -175 -406 -258 -129 -103 -267 -322 -309 -492 -11 -44 -23 -128 -27 -188 l-6 -107 -66 -20 c-285 -84 -591 -117 -1171 -126 -603 -10 -987 23 -1284 108 l-79 23 -4 90 c-9 213 -75 393 -209 566 -71 93 -131 148 -255 236 -166 119 -275 172 -479 236 -313 99 -385 127 -504 196 -193 112 -292 276 -357 591 -21 100 -24 143 -23 325 l0 210 56 280 c103 506 126 673 135 950 6 221 -7 415 -37 556 -11 47 -51 177 -90 290 -39 112 -78 230 -86 263 -21 79 -44 325 -44 468 0 171 23 258 84 320 l27 26 -111 114 -110 113 -50 -53 c-58 -62 -112 -168 -136 -267 -22 -87 -24 -370 -6 -555 17 -165 46 -284 130 -526 81 -234 97 -306 112 -504 13 -187 -11 -584 -40 -639 -5 -9 -26 12 -67 70 -355 500 -572 1220 -574 1904 -1 313 51 599 166 905 214 572 624 1087 1107 1390 509 318 1313 545 2163 610 77 6 160 12 185 14 25 2 221 2 435 1 280 -3 427 -8 520 -19z m4713 -5701 c22 -19 37 -49 62 -125 53 -169 71 -270 79 -465 4 -111 12 -189 19 -203 7 -12 109 -118 226 -235 117 -116 239 -247 270 -289 54 -72 58 -80 51 -115 -16 -88 -128 -145 -325 -165 -190 -20 -258 -17 -410 22 -119 31 -149 35 -260 34 -154 0 -241 -22 -414 -100 -67 -30 -600 -281 -1186 -557 l-1065 -503 -3 34 c-4 46 24 224 55 347 27 109 104 342 137 418 l21 47 925 454 925 453 84 79 c107 101 169 188 243 344 150 315 144 304 214 369 186 174 281 216 352 156z m-10562 -49 c87 -44 190 -136 241 -219 22 -34 76 -136 121 -227 90 -182 170 -294 270 -377 68 -57 273 -169 697 -381 405 -202 1221 -592 1238 -592 8 0 17 -8 20 -17 3 -10 31 -90 62 -178 84 -239 129 -425 142 -592 l6 -84 -114 55 c-63 30 -287 138 -499 241 -422 205 -1033 497 -1487 710 -263 123 -302 138 -385 152 -121 20 -284 12 -486 -21 -188 -32 -339 -34 -462 -7 -168 38 -250 82 -250 137 0 37 52 130 116 207 29 36 130 133 223 216 93 83 179 167 191 186 25 40 33 98 50 352 10 163 40 316 74 381 8 16 31 47 51 67 31 34 38 37 72 32 21 -4 70 -22 109 -41z m7523 -1686 c-141 -351 -229 -697 -233 -915 0 -51 8 -140 19 -205 14 -87 19 -163 19 -310 0 -339 -54 -610 -165 -833 -152 -303 -409 -582 -684 -740 -130 -75 -394 -170 -605 -217 -204 -45 -557 -65 -905 -50 -306 14 -510 50 -795 142 -244 78 -371 158 -575 363 -248 248 -395 493 -465 775 -79 322 -91 653 -34 943 39 195 -52 614 -225 1046 -23 57 -40 106 -37 108 9 10 115 -31 119 -46 3 -9 33 -83 67 -166 193 -474 297 -873 366 -1403 l17 -132 122 -119 c328 -317 709 -466 1335 -522 215 -19 660 -17 810 4 585 82 1084 320 1267 604 36 55 42 73 52 160 51 415 118 714 245 1088 56 165 176 479 189 491 7 7 121 53 133 54 6 0 -11 -54 -37 -120z m-4240 -108 c195 -143 291 -308 308 -532 l6 -81 50 -27 49 -27 -6 -290 c-3 -159 -6 -366 -6 -460 l0 -169 -60 59 c-33 33 -62 66 -65 75 -2 8 -18 112 -35 230 -17 118 -43 269 -56 335 -49 234 -154 581 -253 838 -27 70 -45 127 -40 125 4 -2 53 -36 108 -76z m3877 -58 c-53 -141 -151 -446 -189 -594 -53 -202 -74 -311 -111 -566 -35 -248 -41 -267 -109 -332 l-34 -33 -6 323 c-4 178 -7 386 -7 464 l0 140 59 29 c64 30 71 43 71 129 1 106 58 252 139 353 42 53 208 190 217 180 3 -2 -11 -44 -30 -93z m-577 -889 l1 -160 -43 -26 c-54 -35 -163 -89 -177 -89 -7 0 -10 72 -8 222 l3 222 105 31 105 30 7 -35 c4 -19 7 -107 7 -195z m-2641 189 l92 -28 0 -223 0 -223 -72 36 c-40 20 -89 47 -110 61 l-39 24 2 195 c1 176 3 195 18 191 9 -2 58 -17 109 -33z m2292 -289 l0 -233 -47 -15 c-50 -16 -138 -40 -185 -51 l-28 -6 0 255 c0 197 3 255 13 256 6 1 62 9 122 18 61 9 113 15 118 13 4 -2 7 -108 7 -237z m-1946 215 c33 -5 75 -10 93 -10 l33 0 0 -255 c0 -140 -3 -255 -7 -255 -10 0 -132 33 -193 52 l-45 14 -3 237 -2 238 32 -5 c18 -3 60 -10 92 -16z m1558 -277 c2 -142 2 -260 1 -261 -1 -2 -47 -9 -102 -16 l-101 -12 0 258 c0 142 0 261 0 266 0 4 35 10 77 13 43 3 88 6 100 7 l22 2 3 -257z m-1095 233 c2 -2 2 -122 1 -267 l-3 -265 -104 13 c-58 7 -106 15 -108 17 -2 2 -1 119 3 261 l7 258 101 -7 c55 -4 102 -9 103 -10z m294 -6 l99 0 0 -270 0 -270 -130 0 -130 0 0 276 0 277 31 -7 c17 -3 76 -6 130 -6z m469 -255 c0 -204 -3 -267 -12 -270 -7 -2 -61 -5 -121 -7 l-107 -3 0 273 0 272 120 0 120 0 0 -265z m-1480 -452 c0 -123 -3 -223 -7 -223 -9 0 -132 69 -178 100 l-40 27 3 211 3 210 109 -51 109 -52 1 -222z m2548 110 l-3 -218 -80 -47 c-44 -26 -92 -52 -107 -57 l-27 -10 -3 220 -3 220 105 53 c58 30 108 54 113 55 4 0 6 -97 5 -216z m-348 -163 l0 -229 -122 -39 c-68 -22 -124 -39 -124 -38 -1 1 -5 105 -8 233 l-8 232 44 10 c38 10 209 57 216 60 1 0 2 -102 2 -229z m-1940 187 c90 -26 115 -37 114 -50 0 -9 -1 -112 -2 -228 l-2 -211 -27 6 c-16 4 -72 21 -127 38 l-98 30 3 224 c3 141 8 224 14 224 6 -1 62 -15 125 -33z m1560 -285 l0 -239 -72 -12 c-40 -7 -88 -15 -105 -18 l-33 -5 0 245 0 245 83 10 c45 5 92 10 105 11 l22 1 0 -238z m-1162 212 l62 -7 0 -233 c0 -181 -3 -234 -12 -234 -12 0 -104 13 -175 25 l-33 6 0 231 0 231 48 -6 c26 -4 75 -9 110 -13z m822 -248 c0 -213 -2 -245 -16 -250 -9 -3 -63 -6 -120 -6 l-104 0 0 245 0 244 98 4 c53 1 107 4 120 5 l22 2 0 -244z m-372 -15 l2 -238 -107 4 c-60 2 -118 6 -130 9 l-23 4 0 234 0 234 128 -4 127 -4 3 -239z m-2328 -111 c30 -140 72 -263 133 -390 28 -58 52 -108 54 -111 2 -3 -335 -185 -749 -404 -414 -219 -774 -411 -799 -427 -70 -43 -177 -190 -342 -468 -96 -162 -243 -341 -320 -392 -52 -34 -122 -47 -155 -29 -12 6 -33 32 -48 57 -24 42 -29 68 -50 268 -26 248 -58 445 -81 493 -8 17 -124 136 -258 263 -266 253 -291 285 -283 365 6 51 40 102 77 116 63 25 212 49 301 49 78 0 120 -7 230 -36 253 -67 460 -57 685 30 175 69 422 176 634 276 180 84 832 416 904 461 39 23 35 29 67 -121z m5106 -13 c996 -463 1337 -618 1399 -637 145 -45 323 -42 522 10 65 17 150 33 189 37 169 14 436 -74 480 -159 14 -27 14 -33 -6 -72 -31 -65 -118 -155 -300 -311 -210 -180 -248 -219 -259 -264 -6 -20 -19 -139 -31 -265 -30 -333 -60 -458 -127 -525 -30 -29 -38 -33 -70 -28 -48 8 -146 75 -250 172 -80 74 -85 82 -172 253 -108 214 -166 299 -286 417 l-90 90 -753 390 c-414 214 -757 392 -763 395 -5 4 15 58 50 131 72 151 105 248 134 396 12 62 23 113 23 113 1 0 140 -65 310 -143z",
  p2: "M5280 7757 c-3 -3 -124 -20 -270 -37 -277 -33 -622 -81 -745 -105 -212 -40 -389 -171 -475 -350 -46 -95 -60 -159 -60 -264 0 -100 17 -154 132 -430 50 -119 99 -241 111 -271 50 -136 244 -333 409 -416 218 -110 430 -117 613 -21 219 116 751 854 826 1148 22 84 17 258 -9 352 -49 175 -139 293 -271 358 -56 28 -79 33 -161 37 -52 2 -97 2 -100 -1z",
  p3: "M7347 7749 c-148 -35 -278 -175 -337 -364 -28 -89 -37 -245 -20 -343 31 -185 296 -616 595 -967 139 -163 251 -238 405 -271 86 -18 162 -13 279 18 275 72 489 269 608 560 166 406 193 478 203 527 53 280 -121 566 -411 675 -90 34 -338 73 -899 141 -291 36 -357 40 -423 24z",
  p4: "M6199 6100 c-123 -101 -208 -193 -291 -317 -159 -235 -227 -443 -246 -754 -18 -283 42 -537 145 -617 91 -68 228 5 426 228 l76 85 3 724 c2 477 0 725 -7 727 -5 2 -53 -32 -106 -76z",
  p5: "M6495 6170 c-4 -6 -4 -334 -1 -728 l7 -717 47 -59 c83 -102 216 -222 287 -257 90 -44 134 -38 191 25 91 100 129 267 121 536 -9 284 -36 407 -137 617 -90 188 -207 345 -340 456 -145 121 -168 138 -175 127z",
};

/**
 * Beautiful multi-faceted brilliant-cut purple diamond graphic matching user specification
 */
export function FacetedDiamondGraphic() {
  return (
    <g>
      <circle cx="50" cy="50" r="38" fill="#7e22ce" />
      <polygon points="50,12 77,23 60,25" fill="#d8b4fe" />
      <polygon points="77,23 88,50 75,40" fill="#a855f7" />
      <polygon points="88,50 77,77 75,60" fill="#7e22ce" />
      <polygon points="77,77 50,88 60,75" fill="#7e22ce" opacity="0.9" />
      <polygon points="50,88 23,77 40,75" fill="#7e22ce" />
      <polygon points="23,77 12,50 25,60" fill="url(#grad-dark-purple)" />
      <polygon points="12,50 23,23 25,40" fill="url(#grad-mid-purple)" />
      <polygon points="23,23 50,12 40,25" fill="url(#grad-light-purple)" />
      <polygon points="50,12 60,25 50,31 40,25" fill="url(#grad-light-purple)" />
      <polygon points="77,23 75,40 63,37 60,25" fill="#d8b4fe" />
      <polygon points="88,50 75,60 69,50 75,40" fill="#a855f7" />
      <polygon points="77,77 60,75 63,63 75,60" fill="#7e22ce" />
      <polygon points="50,88 40,75 50,69 60,75" fill="#7e22ce" opacity="0.85" />
      <polygon points="23,77 25,60 37,63 40,75" fill="url(#grad-dark-purple)" />
      <polygon points="12,50 25,40 31,50 25,60" fill="url(#grad-mid-purple)" />
      <polygon points="23,23 40,25 37,37 25,40" fill="url(#grad-light-purple)" />
      <polygon points="60,25 63,37 50,31" fill="#d8b4fe" />
      <polygon points="75,40 69,50 63,37" fill="#a855f7" />
      <polygon points="75,60 63,63 69,50" fill="#7e22ce" />
      <polygon points="60,75 50,69 63,63" fill="#7e22ce" />
      <polygon points="40,75 37,63 50,69" fill="url(#grad-dark-purple)" />
      <polygon points="25,60 31,50 37,63" fill="url(#grad-dark-purple)" />
      <polygon points="25,40 37,37 31,50" fill="url(#grad-mid-purple)" />
      <polygon points="40,25 50,31 37,37" fill="url(#grad-light-purple)" />
      <polygon
        points="50,31 63,37 69,50 63,63 50,69 37,63 31,50 37,37"
        fill="url(#grad-light-purple)"
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth="0.8"
      />
      <polygon
        points="50,38 54,46 62,50 54,54 50,62 46,54 38,50 46,46"
        fill="url(#grad-mid-purple)"
        opacity="0.85"
      />
      <circle
        cx="50"
        cy="50"
        r="38"
        stroke="#f3e8ff"
        strokeWidth="1.2"
        fill="none"
      />
      <line
        x1="60"
        y1="21"
        x2="60"
        y2="29"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="56"
        y1="25"
        x2="64"
        y2="25"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="25" r="1" fill="#ffffff" />
    </g>
  );
}

/**
 * Beautiful multi-faceted cut emerald gemstone graphic matching user specification
 */
export function FacetedEmeraldGraphic() {
  return (
    <g>
      <polygon
        points="32,14 68,14 86,32 86,68 68,86 32,86 14,68 14,32"
        fill="#047857"
        stroke="#a7f3d0"
        strokeWidth="1.2"
      />
      <polygon points="32,14 68,14 62,24 38,24" fill="url(#grad-light-green)" />
      <polygon points="68,14 86,32 76,38 62,24" fill="#6ee7b7" />
      <polygon points="86,32 86,68 76,62 76,38" fill="#10b981" />
      <polygon points="86,68 68,86 62,76 76,62" fill="#047857" />
      <polygon points="68,86 32,86 38,76 62,76" fill="#047857" opacity="0.9" />
      <polygon points="32,86 14,68 24,62 38,76" fill="#047857" />
      <polygon points="14,68 14,32 24,38 24,62" fill="url(#grad-mid-green)" />
      <polygon points="14,32 32,14 38,24 24,38" fill="url(#grad-light-green)" />
      <polygon points="38,24 62,24 76,38 76,62 62,76 38,76 24,62 24,38" fill="#10b981" />
      <polygon points="50,32 68,50 50,68 32,50" fill="url(#grad-light-green)" />
      <line
        x1="72"
        y1="44"
        x2="72"
        y2="54"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="67"
        y1="49"
        x2="77"
        y2="49"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="72" cy="49" r="1.5" fill="#ffffff" />
    </g>
  );
}

/**
 * Beautiful multi-faceted cut fiery orange amber / topaz gemstone graphic matching user specification
 */
export function FacetedAmberGraphic() {
  return (
    <g>
      <polygon
        points="34,16 66,16 84,36 84,66 66,86 34,86 16,66 16,36"
        fill="#c2410c"
        stroke="#fed7aa"
        strokeWidth="1.2"
      />
      <polygon points="34,16 66,16 62,26 38,26" fill="url(#grad-light-orange)" />
      <polygon points="66,16 84,36 74,42 62,26" fill="#f97316" />
      <polygon points="84,36 84,66 74,62 74,42" fill="#c2410c" />
      <polygon points="84,66 66,86 62,76 74,62" fill="#c2410c" opacity="0.9" />
      <polygon points="66,86 34,86 38,76 62,76" fill="#c2410c" />
      <polygon points="34,86 16,66 26,62 38,76" fill="url(#grad-dark-orange)" />
      <polygon points="16,66 16,36 26,42 26,62" fill="url(#grad-mid-orange)" />
      <polygon points="16,36 34,16 38,26 26,42" fill="url(#grad-light-orange)" />
      <polygon
        points="38,26 62,26 74,42 74,62 62,76 38,76 26,62 26,42"
        fill="url(#grad-light-orange)"
      />
      <line
        x1="28"
        y1="36"
        x2="28"
        y2="48"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="22"
        y1="42"
        x2="34"
        y2="42"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="28" cy="42" r="1.5" fill="#ffffff" />
    </g>
  );
}

/**
 * Beautiful multi-faceted cut slate/grey neutral gemstone graphic matching user specification
 */
export function FacetedGreyGraphic() {
  return (
    <g>
      <polygon
        points="26,18 74,18 86,30 86,70 74,82 26,82 14,70 14,30"
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="1.2"
      />
      <polygon points="26,18 74,18 66,28 34,28" fill="url(#grad-light-grey)" />
      <polygon points="74,18 86,30 76,38 66,28" fill="#94a3b8" />
      <polygon points="86,30 86,70 76,62 76,38" fill="#64748b" />
      <polygon points="86,70 74,82 66,72 76,62" fill="#334155" />
      <polygon points="74,82 26,82 34,72 66,72" fill="#334155" opacity="0.9" />
      <polygon points="26,82 14,70 24,62 34,72" fill="#334155" />
      <polygon points="14,70 14,30 24,38 24,62" fill="url(#grad-mid-grey)" />
      <polygon points="14,30 26,18 34,28 24,38" fill="url(#grad-light-grey)" />
      <polygon
        points="34,28 66,28 76,38 76,62 66,72 34,72 24,62 24,38"
        fill="url(#grad-light-grey)"
      />
      <line
        x1="76"
        y1="28"
        x2="76"
        y2="38"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="71"
        y1="33"
        x2="81"
        y2="33"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="76" cy="33" r="1.5" fill="#ffffff" />
    </g>
  );
}

function renderSymbolGraphic(sym: TwistSymbol | null) {
  switch (sym) {
    case 'dark_gem':
      return (
        <g className="g-twist-shake">
          <g transform="scale(0.046) translate(-640, -617)" filter="url(#skullAura)">
            <g transform="translate(0, 1234) scale(0.1, -0.1)" fill="#f43f5e" stroke="none">
              <path d={SKULL_PATHS.p1} />
              <path d={SKULL_PATHS.p2} fill="#ff1744" />
              <path d={SKULL_PATHS.p3} fill="#ff1744" />
              <path d={SKULL_PATHS.p4} />
              <path d={SKULL_PATHS.p5} />
            </g>
          </g>
        </g>
      );
    case 'amber':
      return (
        <g className="g-twist-impact">
          <g filter="url(#amberAura)" transform="scale(0.8) translate(-50, -50)">
            <FacetedAmberGraphic />
          </g>
        </g>
      );
    case 'amethyst':
      return (
        <g className="g-twist-impact">
          <g filter="url(#amethystAura)" transform="scale(0.8) translate(-50, -50)">
            <FacetedDiamondGraphic />
          </g>
        </g>
      );
    case 'neutral':
      return (
        <g className="g-twist-impact">
          <g transform="scale(0.8) translate(-50, -50)">
            <FacetedGreyGraphic />
          </g>
        </g>
      );
    case 'emerald':
    default:
      return (
        <g className="g-twist-impact">
          <g filter="url(#emeraldAura)" transform="scale(0.8) translate(-50, -50)">
            <FacetedEmeraldGraphic />
          </g>
        </g>
      );
  }
}

/**
 * Slot Reel Tumbler Drum in Center of Wheel (matching HashDice vertical rolling reel)
 */
const AnimatedSector = memo(function AnimatedSector({
  ring,
  index,
  totalSectors,
  isActive,
  startAngle,
}: {
  ring: (typeof RINGS_CONFIG)[number];
  index: number;
  totalSectors: number;
  isActive: boolean;
  startAngle: number;
}) {
  const thetaStart = startAngle + index * ring.sectorSpan;
  const thetaEnd = thetaStart + ring.sectorSpan;

  const path = getChevronSectorPath(
    ring.rIn,
    ring.rOut,
    ring.rMid,
    index,
    totalSectors,
    startAngle,
    ring.sectorSpan,
  );

  // Generous padding around chevron tip/notch so mask never clips the chevron edges
  const maskStartDeg = thetaStart - (index === 0 ? 0.5 : CHEV_DEG / 2 + 1.5);
  const maskEndDeg = thetaEnd + (index === totalSectors - 1 ? 0.5 : CHEV_DEG / 2 + 1.5);

  const pStart = polar(ring.rMid, maskStartDeg);
  const pEnd = polar(ring.rMid, maskEndDeg);

  const angleSpan = maskEndDeg - maskStartDeg;
  const arcLength = ring.rMid * degToRad(angleSpan);
  const largeArc = angleSpan > 180 ? 1 : 0;

  const maskArcPath = `M ${pStart.x} ${pStart.y} A ${ring.rMid} ${ring.rMid} 0 ${largeArc} 1 ${pEnd.x} ${pEnd.y}`;
  const maskId = `twist-mask-${ring.id}-${index}`;

  const litFill =
    ring.id === 'emerald'
      ? 'url(#emeraldLitGrad)'
      : ring.id === 'amber'
        ? 'url(#amberLitGrad)'
        : 'url(#amethystLitGrad)';

  const glowFilter =
    ring.id === 'emerald'
      ? 'url(#emeraldAura)'
      : ring.id === 'amber'
        ? 'url(#amberAura)'
        : 'url(#amethystAura)';

  return (
    <g>
      {/* 1. Base stationary unlit track segment */}
      <path
        d={path}
        fill={ring.trackBg}
        stroke="#1e2121"
        strokeWidth="2.5"
      />

      {/* 2. Pure, unclipped Ambient Glow Layer - EXACTLY AS IN IMAGE 2 (NO MASK TO PREVENT CLIPPING) */}
      <motion.path
        d={path}
        fill={ring.trackBg}
        stroke="#1e2121"
        strokeWidth="2.5"
        filter={isActive ? glowFilter : undefined}
        initial={false}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={{
          duration: isActive ? 0.35 : 0.25,
          ease: 'easeInOut',
        }}
        pointerEvents="none"
      />

      {/* 3. SVG Mask for the solid fill wipe (without filter, ensuring crisp chevron bounds) */}
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <motion.path
          d={maskArcPath}
          fill="none"
          stroke="white"
          strokeWidth={ring.rOut - ring.rIn + 12}
          strokeLinecap="butt"
          strokeDasharray={`${arcLength} ${arcLength * 2}`}
          initial={{ strokeDashoffset: isActive ? 0 : arcLength }}
          animate={{ strokeDashoffset: isActive ? 0 : arcLength }}
          transition={{
            duration: isActive ? 0.42 : 0.32,
            ease: isActive ? [0.16, 1, 0.3, 1] : [0.4, 0, 0.2, 1],
          }}
        />
      </mask>

      {/* 4. Lit vibrant gradient segment wiping Left-to-Right / Right-to-Left (NO FILTER to preserve pure glow) */}
      <path
        d={path}
        fill={litFill}
        stroke="#1e2121"
        strokeWidth="2.5"
        mask={`url(#${maskId})`}
      />
    </g>
  );
});

function CenterReelTumbler({
  currentSymbol,
  targetSymbol,
  isSpinning,
  spinSequence,
  isIdle = false,
}: {
  currentSymbol: TwistSymbol | null;
  targetSymbol: TwistSymbol | null;
  isSpinning: boolean;
  spinSequence: number;
  isIdle?: boolean;
}) {
  const [strip, setStrip] = useState<TwistSymbol[]>([currentSymbol ?? 'emerald']);
  const [activeSpin, setActiveSpin] = useState(false);
  const lastTargetRef = useRef<TwistSymbol>(currentSymbol ?? 'emerald');
  const lastSequenceRef = useRef(0);

  const ITEM_HEIGHT = 88;

  useEffect(() => {
    if (!isSpinning) {
      setActiveSpin(false);
      if (currentSymbol && currentSymbol !== lastTargetRef.current) {
        lastTargetRef.current = currentSymbol;
        setStrip([currentSymbol]);
      }
      return;
    }

    if (spinSequence === lastSequenceRef.current && activeSpin) {
      return;
    }

    lastSequenceRef.current = spinSequence;
    const finalTarget = targetSymbol ?? currentSymbol ?? 'emerald';
    lastTargetRef.current = finalTarget;

    // Generate random sequence of gems ending on finalTarget (just like HashDice reel tape)
    const randomGems = Array.from({ length: 9 }, () => {
      const idx = Math.floor(Math.random() * ALL_SYMBOLS.length);
      return ALL_SYMBOLS[idx]!;
    });

    const initial = strip[strip.length - 1] ?? currentSymbol ?? 'emerald';
    setStrip([initial, ...randomGems, finalTarget]);
    setActiveSpin(true);

    const timer = setTimeout(() => {
      setActiveSpin(false);
    }, 650);

    return () => clearTimeout(timer);
  }, [isSpinning, targetSymbol, currentSymbol, spinSequence]);

  const totalDistance = (strip.length - 1) * ITEM_HEIGHT;
  const activeSymbol = activeSpin
    ? (targetSymbol ?? currentSymbol ?? 'emerald')
    : (currentSymbol ?? 'emerald');

  const glowAura = isIdle || activeSymbol === 'neutral'
    ? undefined
    : activeSymbol === 'amethyst'
      ? 'url(#amethystAura)'
      : activeSymbol === 'amber'
        ? 'url(#amberAura)'
        : activeSymbol === 'dark_gem'
          ? 'url(#skullAura)'
          : activeSymbol === 'emerald'
            ? 'url(#emeraldAura)'
            : undefined;

  const borderColor = isIdle || activeSymbol === 'neutral'
    ? '#475569'
    : activeSymbol === 'amethyst'
      ? '#c084fc'
      : activeSymbol === 'amber'
        ? '#f97316'
        : activeSymbol === 'dark_gem'
          ? '#e11d48'
          : activeSymbol === 'emerald'
            ? '#10b981'
            : '#475569';

  return (
    <g transform="translate(250, 250)">
      {/* Seamless circular aperture background */}
      <circle cx="0" cy="0" r="48" fill="#0b1017" />

      {/* Reel Window Aperture (Clipped to pure circle) */}
      <g clipPath="url(#twistCenterReelClip)">
        {/* Tumbling Slot Reel Tape */}
        <motion.g
          style={{ willChange: 'transform' }}
          animate={
            activeSpin
              ? {
                y: [0, -totalDistance],
              }
              : { y: -totalDistance }
          }
          transition={
            activeSpin
              ? {
                duration: 0.65,
                ease: [0.12, 0.75, 0.25, 1.02], // Realistic slot machine deceleration & snap
              }
              : { duration: 0 }
          }
        >
          {strip.map((sym, idx) => (
            <g
              key={idx}
              transform={`translate(0, ${idx * ITEM_HEIGHT})`}
            >
              {renderSymbolGraphic(sym)}
            </g>
          ))}
        </motion.g>

        {/* Top & Bottom Cylindrical Drum Shadows matching HashDice slot roll */}
        <rect
          x="-48"
          y="-48"
          width="96"
          height="24"
          fill="url(#reelTopShadow)"
          pointerEvents="none"
        />
        <rect
          x="-48"
          y="24"
          width="96"
          height="24"
          fill="url(#reelBottomShadow)"
          pointerEvents="none"
        />
      </g>

      {/* Seamless Circular Glowing Rim */}
      <circle
        cx="0"
        cy="0"
        r="48"
        fill="none"
        stroke={borderColor}
        strokeWidth="3"
        filter={glowAura}
        opacity={activeSpin ? 0.7 : 1}
        className="transition-colors duration-300"
      />
    </g>
  );
}

export function TwistStage() {
  const status = useTwistStore((s) => s.status);
  const levels = useTwistStore((s) => s.levels);
  const currentSymbol = useTwistStore((s) => s.currentSymbol);
  const targetSymbol = useTwistStore((s) => s.targetSymbol);
  const spinSequence = useTwistStore((s) => s.spinSequence);
  const currentMultiplier = useTwistStore((s) => s.currentMultiplier);
  const totalProfit = useTwistStore((s) => s.totalProfit);
  const lastResult = useTwistStore((s) => s.lastResult);
  const toastResult = useTwistStore((s) => s.toastResult);

  const isSpinning = status === 'spinning';
  const isSettled = status === 'settled';
  const pillMultiplier =
    currentMultiplier > 0
      ? currentMultiplier
      : isSettled && lastResult && lastResult.outcome === 'win'
        ? lastResult.cashoutMultiplier
        : 0;

  return (
    <div className="relative w-full max-w-[640px] mx-auto flex flex-col items-center justify-center select-none py-1">
      {/* Standard Stage Result Toast matching all other games (Chicken, Crash, Tower) */}
      <StageResultToast
        show={!!toastResult}
        resultKey={toastResult?.id ?? ''}
        tone={toastResult?.tone ?? 'win'}
        label={toastResult?.label ?? ''}
        value={`${toastResult?.tone === 'loss' ? '−' : '+'}$${formatMoney(toastResult?.amount ?? 0)}`}
        detail={toastResult ? formatMultiplier(toastResult.multiplier) : undefined}
      />

      {/* Main Wheel Canvas with Mining Night Scene matching Image 1 */}
      <div className="relative w-full aspect-[1/0.95] max-w-[520px] flex items-center justify-center">
        <svg
          viewBox="0 0 500 500"
          className="w-full h-full select-none overflow-visible"
        >
          <defs>
            {/* Glowing Aura Filters - Fast GPU drop shadows */}
            <filter id="emeraldAura" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#10b981" floodOpacity="0.9" />
            </filter>

            <filter id="amberAura" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#f97316" floodOpacity="0.9" />
            </filter>

            <filter id="amethystAura" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#c084fc" floodOpacity="0.9" />
            </filter>

            <filter id="skullAura" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#f43f5e" floodOpacity="0.9" />
            </filter>

            {/* Pure Circular Radial Glows for Top 3 Gem Badges */}
            <radialGradient id="amethystBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d8b4fe" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#a855f7" stopOpacity="0.5" />
              <stop offset="70%" stopColor="#7e22ce" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
            </radialGradient>

            {/* Faceted Amethyst / Diamond Gradients from user SVG */}
            <linearGradient id="grad-light-purple" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="grad-mid-purple" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#d8b4fe" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#7e22ce" />
            </linearGradient>
            <linearGradient id="grad-dark-purple" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#7e22ce" />
              <stop offset="70%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#d8b4fe" />
            </linearGradient>
            <linearGradient id="white-glint" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>

            {/* Faceted Emerald Gradients from user SVG */}
            <linearGradient id="grad-light-green" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="grad-mid-green" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="grad-dark-green" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="70%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>

            {/* Faceted Amber / Orange Gradients */}
            <linearGradient id="grad-light-orange" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#fed7aa" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="grad-mid-orange" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <linearGradient id="grad-dark-orange" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#c2410c" />
              <stop offset="70%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fed7aa" />
            </linearGradient>

            {/* Faceted Neutral Slate / Grey Gradients */}
            <linearGradient id="grad-light-grey" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="grad-mid-grey" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="grad-dark-grey" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>

            <radialGradient id="amberBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fed7aa" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#f97316" stopOpacity="0.55" />
              <stop offset="70%" stopColor="#ea580c" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="emeraldBadgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#10b981" stopOpacity="0.55" />
              <stop offset="70%" stopColor="#059669" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </radialGradient>

            {/* Linear Gradient for active lit neon green segment */}
            <linearGradient id="emeraldLitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#69f0ae" />
              <stop offset="50%" stopColor="#00e575" />
              <stop offset="100%" stopColor="#00c853" />
            </linearGradient>

            <linearGradient id="amberLitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>

            <linearGradient id="amethystLitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="50%" stopColor="#b388ff" />
              <stop offset="100%" stopColor="#7e22ce" />
            </linearGradient>

            {/* Reel Aperture Clipping Path (Pure Circle) */}
            <clipPath id="twistCenterReelClip">
              <circle cx="0" cy="0" r="48" />
            </clipPath>

            {/* Cylindrical Drum Shadows for 3D Slot Reel effect (matching HashDice) */}
            <linearGradient id="reelTopShadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1017" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#0b1017" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0b1017" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="reelBottomShadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1017" stopOpacity="0" />
              <stop offset="40%" stopColor="#0b1017" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0b1017" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {/* Background Stars / Specks */}
          {[
            [40, 120, 1.5], [80, 80, 1], [110, 140, 1], [420, 70, 1.5], [460, 160, 1],
            [60, 240, 1], [440, 260, 1.5], [470, 310, 1], [30, 360, 1]
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#94a3b8" opacity="0.4" />
          ))}

          {/* Wheel Metallic Base Plate */}
          <circle cx="250" cy="250" r="240" fill="#1e2121" stroke="#393436" strokeWidth="3" />
          <circle cx="250" cy="250" r="238" fill="#323838" stroke="#393436" strokeWidth="1.5" opacity="0.5" />

          {/* Center Dark Core */}
          <circle cx="250" cy="250" r="76" fill="#131920" stroke="#393436" strokeWidth="3" />

          {/* 3 Concentric Rings with Chevron Divisions matching Image 1 */}
          {RINGS_CONFIG.map((ring) => {
            const activeLevel = levels[ring.id];

            return (
              <g key={ring.id}>
                {/* Ring Background Track Segments with smooth Left-to-Right / Right-to-Left sweep */}
                {Array.from({ length: ring.sectors }).map((_, i) => (
                  <AnimatedSector
                    key={i}
                    ring={ring}
                    index={i}
                    totalSectors={ring.sectors}
                    isActive={i < activeLevel}
                    startAngle={START_ANGLE}
                  />
                ))}

                {/* Grooves separating concentric tracks */}
                <circle cx="250" cy="250" r={ring.rIn} fill="none" stroke="#1e2121" strokeWidth="2.5" />
                <circle cx="250" cy="250" r={ring.rOut} fill="none" stroke="#1e2121" strokeWidth="2.5" />

                {/* Soft, creative luminous energy flow when ring is completed (clean & smooth, no dashed clutter) */}
                {activeLevel >= ring.sectors && (
                  <g pointerEvents="none">
                    {/* Continuous subtle neon perimeter glow */}
                    <circle
                      cx="250"
                      cy="250"
                      r={ring.rOut}
                      fill="none"
                      stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                      strokeWidth={1.8}
                      opacity={0.45}
                    />

                    {/* Single soft graceful glowing energy beam smoothly gliding around the ring */}
                    <g
                      className="animate-spin"
                      style={{
                        transformOrigin: '250px 250px',
                        animationDuration: '18s',
                        animationTimingFunction: 'linear',
                      }}
                    >
                      <circle
                        cx="250"
                        cy="250"
                        r={ring.rOut}
                        fill="none"
                        stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                        strokeDasharray={`${Math.round(2 * Math.PI * ring.rOut * 0.28)} ${Math.round(2 * Math.PI * ring.rOut * 0.72)}`}
                        style={{
                          filter: `drop-shadow(0 0 8px ${ring.id === 'emerald' ? 'rgba(0, 229, 117, 0.85)' : ring.id === 'amber' ? 'rgba(255, 145, 0, 0.85)' : 'rgba(192, 132, 252, 0.85)'})`,
                          opacity: 0.95,
                        }}
                      />
                    </g>

                    {/* Inner subtle resting glow */}
                    <circle
                      cx="250"
                      cy="250"
                      r={ring.rIn}
                      fill="none"
                      stroke={ring.id === 'emerald' ? '#00e575' : ring.id === 'amber' ? '#ff9100' : '#c084fc'}
                      strokeWidth={1.5}
                      opacity={0.35}
                    />
                  </g>
                )}

                {/* Multiplier Labels: Bold, Italic, Right-side-up along the arc */}
                {ring.labels.map((label, idx) => {
                  const midAngle = START_ANGLE + (idx + 0.5) * ring.sectorSpan;
                  const { pt, rot } = getTextTransform(ring.rMid, midAngle);
                  const isAchieved = idx < activeLevel;

                  let displayLabel = label;
                  let subLabel: string | null = null;
                  const isLastSector = idx === ring.sectors - 1;

                  if (isLastSector && isAchieved) {
                    const extraHits = Math.max(0, activeLevel - ring.sectors);
                    const stepMult = getSymbolStepMultiplier(ring.id, ring.sectors);
                    const bonusAccum = (1 + extraHits) * stepMult;
                    const dynamicTotal = getRingMultiplier(ring.id, activeLevel);
                    displayLabel = ring.id === 'amethyst' && extraHits === 0 ? '500X' : `+${bonusAccum.toFixed(1)}X`;
                    if (extraHits > 0) {
                      subLabel = `Tot ${dynamicTotal.toFixed(dynamicTotal >= 100 ? 0 : 1)}X`;
                    }
                  }

                  return (
                    <text
                      key={idx}
                      x={pt.x}
                      y={pt.y + (subLabel ? 0 : 4)}
                      textAnchor="middle"
                      transform={`rotate(${rot}, ${pt.x}, ${pt.y})`}
                      className={`font-sans select-none pointer-events-none transition-all ${isAchieved
                        ? 'fill-[#090d15] font-black italic text-xs'
                        : 'fill-[#141a22] font-black italic text-xs'
                        }`}
                      style={{
                        fontWeight: 900,
                        fontStyle: 'italic',
                        paintOrder: 'stroke fill',
                        stroke: isAchieved ? 'rgba(255, 255, 255, 0.45)' : 'transparent',
                        strokeWidth: isAchieved ? 0.8 : 0,
                      }}
                    >
                      {subLabel ? (
                        <>
                          <tspan x={pt.x} dy="-2">{displayLabel}</tspan>
                          <tspan
                            x={pt.x}
                            dy="10"
                            className="font-bold tracking-tight text-[9px] fill-[#090d15]/80"
                            style={{ stroke: 'rgba(255, 255, 255, 0.3)', strokeWidth: 0.5 }}
                          >
                            {subLabel}
                          </tspan>
                        </>
                      ) : (
                        displayLabel
                      )}
                    </text>
                  );
                })}
              </g>
            );
          })}

          {/* Top 12 o'clock Column of Gemstone Badges matching Image 1 */}
          {/* 1. Purple Diamond (Outer Ring, y=40) */}
          <g transform="translate(250, 40)">
            <circle cx="0" cy="0" r="26" fill="url(#amethystBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedDiamondGraphic />
            </g>
          </g>

          {/* 2. Orange Topaz / Amber (Middle Ring, y=98) */}
          <g transform="translate(250, 98)">
            <circle cx="0" cy="0" r="26" fill="url(#amberBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedAmberGraphic />
            </g>
          </g>

          {/* 3. Green Emerald (Inner Ring, y=150) */}
          <g transform="translate(250, 150)">
            <circle cx="0" cy="0" r="26" fill="url(#emeraldBadgeGlow)" pointerEvents="none" />
            <g transform="scale(0.38) translate(-50, -50)">
              <FacetedEmeraldGraphic />
            </g>
          </g>

          {/* Center Gemstone Tumbler Reel (HashDice slot drum roll up animation) */}
          <CenterReelTumbler
            currentSymbol={currentSymbol}
            targetSymbol={targetSymbol}
            isSpinning={isSpinning}
            spinSequence={spinSequence}
            isIdle={status === 'idle' && levels.emerald === 0 && levels.amber === 0 && levels.amethyst === 0}
          />
        </svg>

        {/* Centered Total Profit Pill at bottom of stage matching screenshot (strictly 1 line on all screens) */}
        <div className="absolute bottom-0 sm:bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#42494a]/70 border border-white/10 shadow-lg backdrop-blur-md whitespace-nowrap select-none pointer-events-none">
          <span className="text-xs text-white/70 font-medium whitespace-nowrap shrink-0">Total profit</span>
          <span className="font-mono text-xs font-bold text-white whitespace-nowrap shrink-0">
            ${formatMoney(totalProfit)}
          </span>
          <span
            className={`font-mono text-xs font-bold whitespace-nowrap shrink-0 ${pillMultiplier > 0 ? 'text-[#10b981]' : 'text-white/40'
              }`}
          >
            ({pillMultiplier.toFixed(1)}x)
          </span>
        </div>
      </div>
    </div>
  );
}

export function TwistStatus() {
  const status = useTwistStore((s) => s.status);
  const currentMultiplier = useTwistStore((s) => s.currentMultiplier);
  const lastResult = useTwistStore((s) => s.lastResult);

  if (status === 'spinning') {
    return (
      <StageStatus tone="info" live>
        Spinning Wheel...
      </StageStatus>
    );
  }
  if (status === 'active') {
    return (
      <StageStatus tone="win" live>
        Active · {formatMultiplier(currentMultiplier)}
      </StageStatus>
    );
  }
  if (status === 'cashing_out') {
    return (
      <StageStatus tone="win" live>
        Cashing Out...
      </StageStatus>
    );
  }
  if (status === 'settled' && lastResult) {
    return lastResult.outcome === 'win' ? (
      <StageStatus tone="win">Won ${formatMoney(lastResult.payout)}</StageStatus>
    ) : (
      <StageStatus tone="loss">Twist Busted</StageStatus>
    );
  }
  return <StageStatus>Ready to Twist</StageStatus>;
}

export { TwistRecent } from './TwistHistory';
