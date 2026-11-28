import type { SVGProps } from 'react';

/**
 * Stake-style mallet for the Moles game, drawn upright: striking face pointing
 * down, handle pointing right, white joint centred at (60, 55). The resting
 * (tilted) and striking poses are rotations of this drawing around the joint.
 * The face colour comes from `--g-hammer-face` (class `g-moles-hammer-face`).
 */
export default function HammerSvg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="Hammer"
      {...props}
    >
      {/* Neck between the two barrel ends */}
      <rect x="52" y="30" width="16" height="50" fill="#7F93A1" />

      {/* Back end of the barrel */}
      <ellipse cx="60" cy="32" rx="32" ry="9.5" fill="#7F93A1" />
      <rect x="28" y="14" width="64" height="18" fill="#9CB0BD" />
      <ellipse cx="60" cy="14" rx="32" ry="9.5" fill="#B8C7D1" />
      <ellipse cx="60" cy="14.5" rx="19" ry="5.4" fill="#8DA2B0" />

      {/* Striking end of the barrel */}
      <ellipse cx="60" cy="78" rx="32" ry="9.5" fill="#B8C7D1" />
      <rect x="28" y="78" width="64" height="18" fill="#9CB0BD" />
      <ellipse cx="60" cy="96" rx="32" ry="9.5" fill="#9CB0BD" />
      <ellipse cx="60" cy="96" rx="26" ry="7.6" fill="#22313B" />
      <ellipse
        className="g-moles-hammer-face"
        cx="60"
        cy="96"
        rx="18"
        ry="5.2"
        fill="var(--g-hammer-face, #FFC200)"
      />

      {/* Handle and joint */}
      <path d="M60 49.5h71.5a5.5 5.5 0 0 1 0 11H60z" fill="#FFFFFF" />
      <circle cx="60" cy="55" r="15" fill="#FFFFFF" />
    </svg>
  );
}
