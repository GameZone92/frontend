import type { GameRules } from '../core/types';
import { BUBBLE_RTP, DIFFICULTIES, formatBubble, mysteryAverage, mysteryMax, popChance } from './utils/bubbleShooter';

const rtp = `${Math.round(BUBBLE_RTP * 100)}%`;
const levels = Object.keys(DIFFICULTIES) as (keyof typeof DIFFICULTIES)[];

export const BUBBLE_SHOOTER_RULES: GameRules = {
  title: 'Bubble Shooter',
  tagline: 'Chop the bubbles with the croc’s axe and climb the wall to the jackpot.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Choose your bet and a difficulty. Every chop of the axe is one bet.',
        'Click a glowing bubble and the croc chops it, or press Random Bet to let the croc pick one. The croc starts in a gap in the middle of the bottom row, with bubbles beside it and above it.',
        'The croc always chops from where it stands, without jumping or stepping: a level swing at a bubble beside it, an overhead swing at a bubble above its head.',
        'If the bubble pops, you win your bet times its multiplier, and once the bubble has burst the croc walks into the hole it leaves.',
        'If it doesn’t, the bubble holds, the axe bounces off and flies away and the bet is lost, but a new axe flies into the croc’s hand, it stays where it is and keeps climbing with its next chop.',
        'Miss twice in a row and the croc gets cross. Miss three times in a row and it gets angry for 5 seconds: its face goes red, it opens its jaws wide and breathes fire, then growls and shakes with rage while the walls glow red, and chops much faster and harder. Then it calms down and its misses count from zero again. The odds of every chop stay the same.',
        'From its hole the croc can chop the bubbles beside it and the two above it. It never goes back down.',
        'Change map deals a new wall, with the croc back in the middle of the bottom row.',
      ],
    },
    {
      heading: 'The odds',
      bullets: [
        `A bubble showing m pops with chance ${rtp} ÷ m: a 1.1X bubble pops ${Math.round(popChance(1.1) * 100)}% of the time, a 4X one ${Math.round(popChance(4) * 100)}%.`,
        'Higher bubbles pay more and pop less often, so climbing raises the stakes of each chop.',
      ],
      note: `Every chop returns ${rtp} of the bet on average, whichever bubble it goes at.`,
    },
    {
      heading: 'Special bubbles',
      bullets: [
        'Mystery bubbles (???) always pop and pay a surprise reward, always below the jackpot, and the croc carries on climbing from there. There is one in each of the green, amber and blue bands.',
        'The gift in the middle of the top row is the jackpot: pop it to win the jackpot multiplier. That finishes the map and a new one is dealt.',
        'If the croc ends up with no bubble left to chop, a new map is dealt too.',
      ],
    },
    {
      heading: 'Difficulties',
      payouts: levels.map((d) => {
        const cfg = DIFFICULTIES[d];
        return {
          label: `${cfg.label} · ${formatBubble(cfg.tiers.green[0])} – ${formatBubble(cfg.tiers.purple[1])}`,
          value: `Jackpot ${formatBubble(cfg.jackpot)} · mystery up to ×${mysteryMax(d)} (avg ×${mysteryAverage(d).toFixed(2)})`,
        };
      }),
    },
    {
      heading: 'Provably fair',
      bullets: [
        'Each chop is settled by one number drawn from your seed pair; the map only decides which bubbles you can aim at.',
        'Every chop can be replayed and checked from its bet details once your seed pair is rotated.',
      ],
    },
  ],
};
