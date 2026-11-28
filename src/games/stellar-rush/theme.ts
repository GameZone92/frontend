import type { GameTheme } from '../core';

export const STELLAR_RUSH_THEME: GameTheme = {
  '--g-accent': '#06b6d4', // Cyan Space Drive
  '--g-accent-soft': 'rgba(6, 182, 212, 0.15)',
  '--g-success': '#06b6d4', // Cosmic Cyan for winning tabs & toasts
  '--g-success-fg': '#021820',
  '--g-danger': '#f43f5e', // Meteor flame red
  '--g-danger-fg': '#ffffff',
};

export const STELLAR_COLORS = {
  cyan: '#06b6d4',
  teal: '#14b8a6',
  emerald: '#10b981',
  spaceDark: '#1e2121',
  spaceMid: '#161c24',
  spaceLight: '#1f2733',
  rocketRed: '#ef4444',
  flameOrange: '#f97316',
  flameYellow: '#eab308',
  planetRed: '#ef4444',
  planetGold: '#d97706',
  planetCyan: '#0284c7',
  asteroidGrey: '#64748b',
  asteroidHighlight: '#94a3b8',
} as const;

