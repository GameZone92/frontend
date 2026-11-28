// Small hand-drawn SVG set used across the site.

export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <path
        d="M22 11.5A7 7 0 1 0 23 18h-6"
        fill="none"
        stroke="#14201a"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Gem({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 8h20l9 11-19 22L5 19z" fill="#5be788" />
      <path d="M5 19h38L24 41z" fill="#2fbf6a" />
      <path d="M14 8l4 11h12l4-11" fill="#a9f0c4" opacity=".75" />
      <path d="M18 19l6 22 6-22z" fill="#4fd57f" />
    </svg>
  );
}

export function Bomb({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="22" cy="28" r="14" fill="#2b1f22" stroke="#f43f5e" strokeWidth="2.5" />
      <circle cx="17" cy="23" r="4" fill="#fff" opacity=".18" />
      <path d="M31 17l4-4" stroke="#c9a77b" strokeWidth="3" strokeLinecap="round" />
      <path d="M37 6l1.5 3.5L42 11l-3.5 1.5L37 16l-1.5-3.5L32 11l3.5-1.5z" fill="#f9c230" />
    </svg>
  );
}

export function Mole({ size = 72 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden="true">
      <ellipse cx="36" cy="44" rx="24" ry="26" fill="#8a5a3b" />
      <ellipse cx="36" cy="52" rx="15" ry="14" fill="#c48a5e" />
      <circle cx="27" cy="36" r="4" fill="#1b1414" />
      <circle cx="45" cy="36" r="4" fill="#1b1414" />
      <circle cx="28.3" cy="34.6" r="1.3" fill="#fff" />
      <circle cx="46.3" cy="34.6" r="1.3" fill="#fff" />
      <ellipse cx="36" cy="45" rx="6" ry="4.5" fill="#f28ca0" />
      <rect x="32.5" y="50" width="7" height="6" rx="1.5" fill="#fff" />
      <path d="M36 50v6" stroke="#ddd" strokeWidth="1" />
      <path d="M22 46l-9-2M22 49l-9 2M50 46l9-2M50 49l9 2" stroke="#3a2a22" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Hammer({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <rect x="25" y="20" width="6" height="32" rx="3" fill="#c9a77b" transform="rotate(-35 28 36)" />
      <rect x="8" y="6" width="34" height="16" rx="5" fill="#f9c230" transform="rotate(-35 25 14)" />
      <rect x="8" y="6" width="8" height="16" rx="3" fill="#d79c12" transform="rotate(-35 25 14)" />
    </svg>
  );
}

export function Shield({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 12l2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Bolt({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function Code({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Palette({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3a9 9 0 100 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.7 0-1 .8-1.7 1.8-1.7H17a4 4 0 004-4C21 6.6 17 3 12 3z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="7.5" cy="11" r="1.3" fill="currentColor" />
      <circle cx="10.5" cy="7.3" r="1.3" fill="currentColor" />
      <circle cx="15" cy="7.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function Device({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="15" y="9" width="6" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 18h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Chart({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
