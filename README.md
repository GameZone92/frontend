# Winpeer Frontend

Modern, high-performance web client for the Winpeer casino and arcade game platform built with React 19, Vite, Tailwind CSS, and Zustand.

---

## 📁 Folder Structure

```text
frontend/
├── src/
│   ├── App.tsx                 # Root application & routing
│   ├── main.tsx                # Client entry point
│   ├── auth/                   # Authentication & user session management
│   ├── config/                 # Platform configuration & API URLs
│   ├── design-system/          # Core reusable UI components & themes
│   ├── landing/                # Winpeer showcase, catalog & pricing
│   ├── provably-fair/          # Universal Provably Fair verification modal
│   ├── services/               # Axios API client & backend endpoints
│   ├── shared/                 # Shared layouts, modals & navigation
│   └── games/                  # Modular casino & arcade games
│       ├── core/               # Portable game frame, 3D tiles & controls
│       ├── bars/               # Gold Bars game
│       ├── chicken/            # Chicken lane game
│       ├── mines/              # Mines 5x5 grid game
│       ├── plinko/             # Plinko peg drop game
│       ├── crash/              # Crash curve game
│       └── ...
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Run Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server (Vite hot-reload)
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

Development server runs by default at `http://localhost:5173`.

---

## 🎮 Included Games

- **Bars** (Gold Bars)
- **Mines**
- **Chicken**
- **Plinko**
- **Crash** & **Double**
- **Dice**, **HashDice** & **Color Dice**
- **Limbo**
- **Blackjack** & **Baccarat**
- **Video Poker** & **Teen Patti**
- **Tower** & **Pump**
- **Coinflip**
- **Keno** & **Bingo**
- **Wheel** / **Spin** & **Twist**
- **Russian Roulette** & **Darts**
- **Diamonds**, **Snakes**, **Drill**, **Moles**, **Tarot**, **Jade**, **RPS**, **Scratch**
