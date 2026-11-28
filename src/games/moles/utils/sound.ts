import { getPlatform } from '../../core/platform';

// Sample clips (served from /public/moles). Each play clones the preloaded
// element so quick repeats overlap instead of cutting each other off.
const CLIPS = {
  hammer: '/moles/hammer_sound.mp3',
  start: '/moles/start_moles_game.mp3',
  move: '/moles/hamaster_move.mp3',
  show: '/moles/show_hamster.mp3',
  hit: '/moles/hamaster_hit.mp3',
  missed: '/moles/missed.mp3',
  win: '/moles/win.mp3',
} as const;

const clipCache = new Map<keyof typeof CLIPS, HTMLAudioElement>();

function playClip(name: keyof typeof CLIPS, volume = 1) {
  const { sound } = getPlatform();
  if (!sound.isEnabled() || typeof Audio === 'undefined') return;

  let base = clipCache.get(name);
  if (!base) {
    base = new Audio(CLIPS[name]);
    base.preload = 'auto';
    clipCache.set(name, base);
  }
  const clip = base.cloneNode() as HTMLAudioElement;
  clip.volume = volume;
  clip.play().catch(() => {});
}

/** Hover hammer appearing over the board or moving to another hole */
export function playHammerSound() {
  playClip('hammer', 0.6);
}

/** Bet placed, round starting */
export function playStartSound() {
  playClip('start');
}

/** Moles popping out: mole count changed, or they come up laughing after a miss */
export function playShowHamsterSound() {
  playClip('show');
}

/** Hole clicked: the moles pop up as the hammer swings */
export function playMoveSound() {
  playClip('move');
}

/** Hammer lands on a mole */
export function playHitSound() {
  playClip('hit');
}

/** Hammer lands on an empty hole */
export function playMissedSound() {
  playClip('missed');
}

/** Cashing out */
export function playWinSound() {
  playClip('win');
}
