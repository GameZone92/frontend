/**
 * SoundManager: every sound of Slots Samurai, synthesised with the Web Audio
 * API (no audio files): koto plucks in the miyako-bushi scale, taiko drums,
 * a temple gong and wood-block reel stops. It knows nothing
 * about the game: the sound hook maps store changes to cues.
 */
export type SoundCue =
  | 'spin'
  | 'reelStop'
  | 'anticipation'
  | 'scatter'
  | 'win'
  | 'bigWin'
  | 'retrigger'
  | 'freeSpinsIntro'
  | 'bonusResult'
  | 'click';

export interface PlayOptions {
  /** 0-based reel (reel stop pitch). */
  index?: number;
  /** Cue strength, e.g. number of winning lines. */
  intensity?: number;
}

/** Miyako-bushi (D, E♭, G, A, B♭) across two octaves. */
const SCALE = [293.66, 311.13, 392.0, 440.0, 466.16, 587.33, 622.25, 783.99, 880.0, 932.33, 1174.66];

type Ctor = typeof AudioContext;

export class SoundManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private readonly isEnabled: () => boolean;
  private live = new Set<AudioScheduledSourceNode>();

  constructor(isEnabled: () => boolean) {
    this.isEnabled = isEnabled;
  }

  /** Creates / resumes the audio context. Call from a user gesture (browsers start audio only from one). */
  unlock(): void {
    const ctx = this.context();
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  }

  play(cue: SoundCue, opts: PlayOptions = {}): void {
    if (!this.isEnabled()) return;
    const ctx = this.context();
    if (!ctx || ctx.state === 'closed') return;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    const t = ctx.currentTime + 0.01;
    switch (cue) {
      case 'spin':
        this.whoosh(t, 0.55, 0.12);
        break;
      case 'reelStop':
        this.woodBlock(t, 520 + (opts.index ?? 0) * 40);
        break;
      case 'anticipation':
        this.tremolo(t, 1.2);
        break;
      case 'scatter':
        this.chime(t, 1318.5);
        break;
      case 'win':
        this.arpeggio(t, Math.min(3 + (opts.intensity ?? 1), 7), 0.085);
        break;
      case 'bigWin':
        this.taiko(t, 0.9);
        this.taiko(t + 0.22, 0.7);
        this.taiko(t + 0.44, 1);
        this.gong(t + 0.44, 0.35);
        this.arpeggio(t + 0.5, 9, 0.07);
        break;
      case 'retrigger':
        this.chime(t, 1174.66);
        this.chime(t + 0.12, 1568);
        this.taiko(t, 0.6);
        break;
      case 'freeSpinsIntro':
        this.gong(t, 0.45);
        this.arpeggio(t + 0.3, 8, 0.09);
        break;
      case 'bonusResult':
        this.gong(t, 0.4);
        this.arpeggio(t + 0.15, 7, 0.08);
        break;
      case 'click':
        this.woodBlock(t, 1400, 0.05);
        break;
    }
  }

  /** Silences everything still ringing. */
  stopAll(): void {
    this.live.forEach((n) => {
      try {
        n.stop();
      } catch {
        // already stopped
      }
    });
    this.live.clear();
  }

  // ── building blocks ──────────────────────────────────────────────────────

  private context(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const W = window as unknown as { AudioContext?: Ctor; webkitAudioContext?: Ctor };
    const C = W.AudioContext ?? W.webkitAudioContext;
    if (!C) return null;
    try {
      this.ctx = new C();
    } catch {
      return null;
    }
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp).connect(this.ctx.destination);
    return this.ctx;
  }

  private track<T extends AudioScheduledSourceNode>(node: T, stopAt: number): T {
    this.live.add(node);
    node.onended = () => this.live.delete(node);
    node.stop(stopAt);
    return node;
  }

  private envelope(start: number, attack: number, peak: number, decay: number): GainNode {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
    g.connect(this.master!);
    return g;
  }

  private noise(): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }

  private osc(type: OscillatorType, freq: number, start: number, end: number, out: AudioNode): OscillatorNode {
    const o = this.ctx!.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    o.connect(out);
    o.start(start);
    return this.track(o, end);
  }

  private noiseBurst(start: number, dur: number, out: AudioNode): AudioBufferSourceNode {
    const src = this.ctx!.createBufferSource();
    src.buffer = this.noise();
    src.loop = true;
    src.connect(out);
    src.start(start);
    return this.track(src, start + dur);
  }

  private filter(type: BiquadFilterType, freq: number, q: number, out: AudioNode): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(out);
    return f;
  }

  /** Koto pluck: bright attack, quick decay, a little detune. */
  private koto(start: number, freq: number, peak = 0.18) {
    const env = this.envelope(start, 0.004, peak, 0.9);
    const lp = this.filter('lowpass', freq * 6, 0.7, env);
    lp.frequency.setValueAtTime(freq * 8, start);
    lp.frequency.exponentialRampToValueAtTime(freq * 1.5, start + 0.6);
    this.osc('triangle', freq, start, start + 1, lp);
    this.osc('sawtooth', freq * 1.003, start, start + 1, this.envelope(start, 0.003, peak * 0.25, 0.35));
  }

  private arpeggio(start: number, notes: number, gap: number) {
    for (let i = 0; i < notes; i++) this.koto(start + i * gap, SCALE[Math.min(SCALE.length - 1, i + 1)]!, 0.16);
  }

  /** Taiko: a pitched thump with a skin slap. */
  private taiko(start: number, strength: number) {
    const env = this.envelope(start, 0.005, 0.55 * strength, 0.45);
    const o = this.ctx!.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, start);
    o.frequency.exponentialRampToValueAtTime(48, start + 0.35);
    o.connect(env);
    o.start(start);
    this.track(o, start + 0.5);
    this.noiseBurst(start, 0.06, this.filter('lowpass', 900, 0.8, this.envelope(start, 0.002, 0.25 * strength, 0.08)));
  }

  /** Temple gong: inharmonic partials with a long tail. */
  private gong(start: number, peak: number) {
    [1, 1.48, 2.11, 2.73, 3.41].forEach((ratio, i) => {
      const env = this.envelope(start, 0.01, peak / (i + 1.4), 2.6 - i * 0.3);
      this.osc('sine', 98 * ratio, start, start + 3, env);
    });
  }

  private woodBlock(start: number, freq: number, peak = 0.22) {
    const env = this.envelope(start, 0.002, peak, 0.09);
    const o = this.ctx!.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, start);
    o.frequency.exponentialRampToValueAtTime(freq * 0.62, start + 0.08);
    o.connect(env);
    o.start(start);
    this.track(o, start + 0.12);
    this.noiseBurst(start, 0.02, this.filter('bandpass', 2500, 1.5, this.envelope(start, 0.001, peak * 0.4, 0.02)));
  }

  private whoosh(start: number, dur: number, peak: number) {
    const env = this.envelope(start, dur * 0.4, peak, dur * 0.6);
    const bp = this.filter('bandpass', 400, 1.2, env);
    bp.frequency.setValueAtTime(350, start);
    bp.frequency.exponentialRampToValueAtTime(1800, start + dur);
    this.noiseBurst(start, dur + 0.05, bp);
  }

  private chime(start: number, freq: number) {
    this.osc('sine', freq, start, start + 1.4, this.envelope(start, 0.003, 0.16, 1.2));
    this.osc('sine', freq * 2.76, start, start + 0.8, this.envelope(start, 0.002, 0.05, 0.6));
  }

  private tremolo(start: number, dur: number) {
    const env = this.envelope(start, dur * 0.7, 0.09, dur * 0.3);
    const lfoGain = this.ctx!.createGain();
    lfoGain.gain.value = 0.5;
    const o = this.ctx!.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(392, start);
    o.frequency.linearRampToValueAtTime(587.33, start + dur);
    const amp = this.ctx!.createGain();
    amp.gain.value = 0.5;
    o.connect(amp).connect(env);
    this.osc('sine', 14, start, start + dur, lfoGain);
    lfoGain.connect(amp.gain);
    o.start(start);
    this.track(o, start + dur);
  }
}
