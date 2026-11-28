import type { GameTheme } from '../core';

export const TWIST_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  '--g-accent-soft': 'color-mix(in oklab, var(--primary) 15%, transparent)',
};

export const TWIST_COLORS = {
  primary: '#18f396',
  accent: '#00f0ff',
  danger: '#ff2a6d',
  warning: '#fbbf24',
  water: {
    base: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.7)',
    gradient: 'from-cyan-400 to-blue-600',
  },
  earth: {
    base: '#10b981',
    glow: 'rgba(16, 185, 129, 0.7)',
    gradient: 'from-emerald-400 to-green-600',
  },
  fire: {
    base: '#ff2a6d',
    glow: 'rgba(255, 42, 109, 0.7)',
    gradient: 'from-pink-500 to-rose-600',
  },
  skull: {
    base: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.7)',
    gradient: 'from-purple-500 to-red-600',
  },
  wind: {
    base: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.5)',
    gradient: 'from-slate-300 to-slate-500',
  },
} as const;
