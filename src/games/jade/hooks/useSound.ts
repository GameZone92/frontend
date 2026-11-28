import { useEffect } from 'react';
import cutSoundUrl from '../../../assets/games/jade/assets/sounds/cut-DVom0DoK.mp3';
import cutEmptySoundUrl from '../../../assets/games/jade/assets/sounds/cut_empty-D1ytTYXm.mp3';
import winSoundUrl from '../../../assets/games/jade/assets/sounds/win-Daihxts2.mp3';
import { getPlatform } from '../../core/platform';
import {
  CUT_MS,
  batchPace,
  useJadeStore,
  type JadeState,
} from '../store/jadeStore';
import type { JadeGrade } from '../types';

const CLIPS = {
  grind: cutSoundUrl,
  empty: cutEmptySoundUrl,
  reveal: winSoundUrl,
} as const;

type Clip = keyof typeof CLIPS;
const clipCache = new Map<Clip, HTMLAudioElement>();

function clipFor(name: Clip): HTMLAudioElement {
  let base = clipCache.get(name);
  if (!base) {
    base = new Audio(CLIPS[name]);
    base.preload = 'auto';
    clipCache.set(name, base);
  }
  return base;
}

function playClip(name: Clip) {
  const { sound } = getPlatform();
  if (!sound.isEnabled() || typeof Audio === 'undefined') return;
  try {
    const clip = clipFor(name).cloneNode() as HTMLAudioElement;
    clip.volume = 0.6;
    clip.play().catch(() => {});
  } catch {
    // Audio is best effort
  }
}

let ctx: AudioContext | null = null;

/** The shared audio context, created on first use and resumed if the browser suspended it. */
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** `seconds` of white noise. */
function noise(ac: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ac.createBuffer(
    1,
    Math.ceil(ac.sampleRate * seconds),
    ac.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** The saw grinding through stone for `length` seconds: band-passed noise under a whine that rises as it bites. */
function playGrind(ac: AudioContext, length: number) {
  const now = ac.currentTime;

  const grit = noise(ac, length);
  const band = ac.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(1400, now);
  band.frequency.linearRampToValueAtTime(2600, now + length * 0.6);
  band.Q.value = 1.2;
  const gritGain = ac.createGain();
  gritGain.gain.setValueAtTime(0.0001, now);
  gritGain.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
  gritGain.gain.setValueAtTime(0.16, now + length * 0.75);
  gritGain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  grit.connect(band).connect(gritGain).connect(ac.destination);
  grit.start(now);

  const whine = ac.createOscillator();
  whine.type = 'sawtooth';
  whine.frequency.setValueAtTime(320, now);
  whine.frequency.linearRampToValueAtTime(520, now + length * 0.6);
  whine.frequency.linearRampToValueAtTime(380, now + length);
  const whineGain = ac.createGain();
  whineGain.gain.setValueAtTime(0.0001, now);
  whineGain.gain.exponentialRampToValueAtTime(0.025, now + 0.08);
  whineGain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  whine.connect(whineGain).connect(ac.destination);
  whine.start(now);
  whine.stop(now + length);
}

type Gem = Exclude<JadeGrade, 'stone'>;

/** Notes of the chime for each gem: higher and fuller as the gem gets rarer. */
const GRADE_NOTES: Record<Gem, number[]> = {
  garnet: [523.25],
  amethyst: [659.25, 783.99],
  topaz: [783.99, 1046.5],
  jade: [783.99, 987.77, 1318.51, 1567.98],
};

function playChime(ac: AudioContext, grade: Gem) {
  const now = ac.currentTime;
  GRADE_NOTES[grade].forEach((freq, i) => {
    const start = now + i * 0.06;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.62);
  });
}

/** An empty stone splitting: a sharp, high-passed snap. */
function playSnap(ac: AudioContext) {
  const now = ac.currentTime;
  const snap = noise(ac, 0.25);
  const high = ac.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 1800;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  snap.connect(high).connect(gain).connect(ac.destination);
  snap.start(now);
}

type Cue =
  | { kind: 'grind'; length: number }
  | { kind: 'reveal'; grade: Gem; multiplier: number }
  | { kind: 'empty' };

/**
 * The saw as each stone goes under the laser, then a chime for the gem it
 * reveals or a snap for an empty stone. A batch's stones are cut one after
 * another, so each gets its own.
 */
function detect(prev: JadeState, next: JadeState): Cue[] {
  const cues: Cue[] = [];
  const count = next.batch.length;
  const started = next.status === 'cutting' && prev.status !== 'cutting';
  // A lone stone is under the laser as the cut starts; a batch's as the belt brings each in
  const underLaser = started
    ? count === 0
    : next.status === 'cutting' && next.batchAt > prev.batchAt;
  if (underLaser) {
    cues.push({
      kind: 'grind',
      length: (count > 1 ? batchPace(count).cut : CUT_MS) / 1000,
    });
  }
  // Each cut starts the count over, so a rise is the stones just cut
  for (const gem of next.batch.slice(prev.batchCut, next.batchCut)) {
    cues.push(
      gem.id === 'stone'
        ? { kind: 'empty' }
        : { kind: 'reveal', grade: gem.id, multiplier: gem.multiplier },
    );
  }
  return cues;
}

function play(cue: Cue) {
  const { sound } = getPlatform();
  if (!sound.isEnabled()) return;
  if (cue.kind === 'reveal') sound.chirp(cue.multiplier);
  else if (cue.kind === 'empty') sound.boom();

  if (cue.kind === 'grind') playClip('grind');
  else if (cue.kind === 'empty') playClip('empty');
  else if (cue.kind === 'reveal') playClip('reveal');

  const ac = audio();
  if (!ac) return;
  try {
    if (cue.kind === 'grind') playGrind(ac, cue.length);
    else if (cue.kind === 'reveal') playChime(ac, cue.grade);
    else playSnap(ac);
  } catch {
    // Audio is best effort.
  }
}

export function useSound(): void {
  useEffect(() => {
    if (typeof Audio !== 'undefined') (Object.keys(CLIPS) as Clip[]).forEach(clipFor);
    let prev = useJadeStore.getState();
    return useJadeStore.subscribe((next) => {
      const cues = detect(prev, next);
      prev = next;
      cues.forEach(play);
    });
  }, []);
}
