/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '475px',
      },
      colors: {
        bg: {
          950: '#05060b',
          900: '#0a0d14',
          800: '#10141d',
          700: '#161b27',
          600: '#1d2333',
          500: '#252c40',
        },
        accent: {
          green: '#00ffa3',
          'green-dim': '#00d68f',
          red: '#ff4d6d',
          gold: '#ffc857',
          yellow: '#ffb627',
          purple: '#9b6dff',
          pink: '#ff5dab',
          blue: '#3aa1ff',
          cyan: '#5ee7ff',
        },
        muted: '#7c879a',
      },
      fontFamily: {
        sans: ['avertastd', 'Nunito Sans', 'system-ui', 'sans-serif'],
        display: ['avertastd', 'Nunito Sans', 'system-ui', 'sans-serif'],
        mono: ['avertastd-mono', 'avertastd', 'Nunito Sans', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        display: '-0.02em',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(circle at center, var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-aurora':
          'radial-gradient(at 18% 12%, rgba(0,255,163,0.12) 0px, transparent 45%),' +
          'radial-gradient(at 82% 8%, rgba(58,161,255,0.10) 0px, transparent 40%),' +
          'radial-gradient(at 78% 92%, rgba(155,109,255,0.14) 0px, transparent 45%),' +
          'radial-gradient(at 12% 88%, rgba(255,93,171,0.10) 0px, transparent 40%)',
        'grid':
          'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),' +
          'linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
      boxShadow: {
        glow: '0 0 60px rgba(0,255,163,0.35), 0 0 120px rgba(0,255,163,0.15)',
        'glow-red': '0 0 60px rgba(255,77,109,0.35), 0 0 120px rgba(255,77,109,0.15)',
        'glow-gold': '0 0 60px rgba(255,200,87,0.35), 0 0 120px rgba(255,200,87,0.15)',
        card: '0 6px 24px -8px rgba(0,0,0,0.6)',
        'inner-glow': 'inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s ease-out',
        'pop-in': 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        shake: 'shake 0.45s cubic-bezier(.36,.07,.19,.97) both',
        'aurora-drift': 'auroraDrift 24s ease-in-out infinite',
        'grid-pan': 'gridPan 22s linear infinite',
        'spin-slow': 'spin 14s linear infinite',
        'shine': 'shine 2.4s ease-in-out infinite',
        'count-pulse': 'countPulse 1s cubic-bezier(0.4,0,0.6,1) infinite',
        'dot-trail': 'dotTrail 1.4s ease-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        popIn: {
          '0%': { opacity: 0, transform: 'scale(0.85)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        shake: {
          '10%, 90%': { transform: 'translate3d(-1px, 0, 0)' },
          '20%, 80%': { transform: 'translate3d(2px, 0, 0)' },
          '30%, 50%, 70%': { transform: 'translate3d(-4px, 0, 0)' },
          '40%, 60%': { transform: 'translate3d(4px, 0, 0)' },
        },
        auroraDrift: {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { transform: 'translate3d(0,-20px,0) scale(1.05)' },
        },
        gridPan: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '40px 40px' },
        },
        shine: {
          '0%': { transform: 'translateX(-120%)' },
          '60%, 100%': { transform: 'translateX(220%)' },
        },
        countPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.04)', opacity: '0.85' },
        },
        dotTrail: {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(2.6)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
