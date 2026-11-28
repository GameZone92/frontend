import type { GameRules } from '../core/types';
import { MAX_BULLETS, multiplierOf, roundMultiplier, shotsLabel } from './utils/russianRoulette';

/** The multiplier ladder with 1 bullet: each survived shot is 1 ÷ the odds of surviving it. */
const LADDER = Array.from({ length: MAX_BULLETS }, (_, i) => {
  const survived = i + 1;
  const shots = Array.from({ length: survived }, () => ({ shooter: 'player' as const, fired: false }));
  return {
    label: `${shotsLabel(survived)} survived`,
    value: `${roundMultiplier(multiplierOf(1, shots)).toFixed(2)}x`,
  };
});

export const RUSSIAN_ROULETTE_RULES: GameRules = {
  title: 'Bullet',
  tagline: 'Survive your own shots, then shoot the enemy.',
  accent: 'red',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Load 1 to 5 bullets, then press Fire. The bullets go into random chambers of a six-chamber cylinder, and every shot of the round uses the next chamber.',
        'Fire shoots yourself. An empty chamber is a click: you survive and your multiplier goes up. A loaded one ends the round and you lose the bet. You can fire as many times as you like.',
        'After your shot you can press Switch: the enemy shoots himself once, automatically. If the gun fires you win your bet times the multiplier. If he survives, the gun comes back to you.',
        'You always fire first when the gun returns to you; Switch opens again after your next shot.',
        'Once every chamber left is loaded the next shot is certain to fire, so it plays by itself: the enemy shoots if you just survived (you win), and you shoot if he just survived (you lose).',
        'Surviving a shot never pays by itself. A round pays only when the enemy dies.',
      ],
    },
    {
      heading: 'Multiplier',
      payouts: LADDER,
      note: 'Shown for 1 bullet. Each survived shot multiplies by 1 divided by your chance of surviving it, so more bullets pay more per shot. The enemy surviving does not change the multiplier, but it uses up a chamber and raises the risk of your next shot.',
    },
    {
      heading: 'Edge',
      bullets: ['97% return to player however many bullets you load and however you play.'],
    },
  ],
};
