import { Bomb, Mole } from './Icons';
import { Chest, Coin, Crystal, Dice, Rocket, Wheel } from './Art';

// Fan of game cards around a glowing mystery chest, all drawn in code.
const CARDS = [
  { label: 'Crash', art: <Rocket size={70} />, x: 3, y: 36, r: -24, from: '#5b21b6', to: '#1e1b4b' },
  { label: 'Mines', art: <Bomb size={64} />, x: 21, y: 9, r: -13, from: '#f97316', to: '#7c2d12' },
  { label: 'Dice', art: <Dice size={70} />, x: 41, y: 1, r: 4, from: '#2563eb', to: '#1e1b4b' },
  { label: 'Moles', art: <Mole size={66} />, x: 60, y: 9, r: 14, from: '#16a34a', to: '#14532d' },
  { label: 'Wheel', art: <Wheel size={66} />, x: 77, y: 34, r: 24, from: '#0ea5e9', to: '#1e3a8a' },
];

const COINS = [
  { x: 2, y: 66, s: 40 }, { x: 14, y: 80, s: 34 }, { x: 84, y: 70, s: 42 }, { x: 74, y: 86, s: 30 },
  { x: 36, y: 30, s: 26 }, { x: 70, y: 4, s: 30 }, { x: 94, y: 22, s: 24 },
];
const CRYSTALS = [
  { x: 16, y: 6, s: 30 }, { x: 54, y: -2, s: 28 }, { x: 8, y: 30, s: 22 }, { x: 88, y: 52, s: 30 }, { x: 28, y: 62, s: 20 },
];

export default function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-art__glow" />
      {CARDS.map((c, i) => (
        <div
          key={c.label}
          className="hcard"
          style={{ left: `${c.x}%`, top: `${c.y}%`, '--r': `${c.r}deg`, '--from': c.from, '--to': c.to, animationDelay: `${i * -1.1}s` }}
        >
          <div className="hcard__art">{c.art}</div>
          <span className="hcard__label">{c.label}</span>
        </div>
      ))}
      <div className="hero-art__platform" />
      <div className="hero-art__chest"><Chest /></div>
      {COINS.map((c, i) => (
        <span key={`c${i}`} className="hero-art__bit" style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: `${i * -0.7}s` }}>
          <Coin size={c.s} />
        </span>
      ))}
      {CRYSTALS.map((c, i) => (
        <span key={`g${i}`} className="hero-art__bit" style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: `${i * -0.9}s` }}>
          <Crystal size={c.s} />
        </span>
      ))}
    </div>
  );
}
