import { state } from '../core/state';

// Every sound is synthesised, there are no audio files. Nothing plays until the player taps START.
export type SoundName =
  | 'shot' | 'rocket' | 'whistle' | 'explosion' | 'spin' | 'crate' | 'shield' | 'block' | 'turbo' | 'super' | 'ready' | 'swap' | 'oil' | 'alarm' | 'beep' | 'go' | 'bounce' | 'land' | 'finish' | 'arrive';
interface Tone { type: OscillatorType; from: number; to: number; time: number; volume: number; delay?: number }

const TONES: Partial<Record<SoundName, readonly Tone[]>> = {
  shot: [{ type: 'square', from: 900, to: 180, time: 0.13, volume: 0.1 }],
  rocket: [{ type: 'sawtooth', from: 160, to: 520, time: 0.35, volume: 0.1 }],
  whistle: [{ type: 'sine', from: 1900, to: 420, time: 0.62, volume: 0.13 }],
  spin: [{ type: 'triangle', from: 700, to: 90, time: 0.9, volume: 0.2 }],
  crate: [{ type: 'triangle', from: 620, to: 660, time: 0.08, volume: 0.2 }, { type: 'triangle', from: 930, to: 980, time: 0.13, volume: 0.2, delay: 0.08 }],
  shield: [{ type: 'sine', from: 300, to: 900, time: 0.35, volume: 0.22 }],
  block: [{ type: 'sine', from: 1400, to: 500, time: 0.3, volume: 0.25 }],
  turbo: [{ type: 'sawtooth', from: 120, to: 700, time: 0.6, volume: 0.1 }],
  super: [{ type: 'sawtooth', from: 220, to: 440, time: 0.18, volume: 0.13 }, { type: 'sawtooth', from: 440, to: 880, time: 0.3, volume: 0.13, delay: 0.14 }],
  ready: [0, 1, 2].map((i) => ({ type: 'triangle' as const, from: 523 * [1, 1.26, 1.5][i]!, to: 523 * [1, 1.26, 1.5][i]!, time: 0.14, volume: 0.16, delay: i * 0.09 })),
  swap: [{ type: 'sine', from: 200, to: 1600, time: 0.3, volume: 0.2 }, { type: 'sine', from: 1600, to: 200, time: 0.3, volume: 0.2, delay: 0.25 }],
  oil: [{ type: 'sine', from: 240, to: 70, time: 0.5, volume: 0.25 }],
  alarm: [{ type: 'square', from: 1250, to: 1250, time: 0.07, volume: 0.09 }],
  beep: [{ type: 'square', from: 440, to: 440, time: 0.14, volume: 0.1 }],
  go: [{ type: 'square', from: 880, to: 880, time: 0.45, volume: 0.1 }],
  bounce: [{ type: 'triangle', from: 260, to: 120, time: 0.12, volume: 0.2 }],
  finish: [523, 659, 784, 1047].map((note, i) => ({ type: 'triangle' as const, from: note, to: note, time: i < 3 ? 0.18 : 0.6, volume: 0.2, delay: i * 0.13 })),
  arrive: [{ type: 'triangle', from: 880, to: 900, time: 0.09, volume: 0.09 }],
  land: [{ type: 'sine', from: 120, to: 42, time: 0.22, volume: 0.5 }, { type: 'triangle', from: 260, to: 90, time: 0.1, volume: 0.16 }],
};

const MUTE_KEY = 'tiny-havoc-muted';
let audio: AudioContext | null = null;
let master: GainNode | null = null;
let engine: { osc: OscillatorNode; gain: GainNode } | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  // Storage is blocked, start with sound.
}

export const isMuted = (): boolean => muted;

export function toggleMute(): void {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.8;
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Not remembered, that is fine.
  }
}

/** Browsers allow sound only after a tap, so this runs from the START button. */
export function unlockAudio(): void {
  if (audio) {
    void audio.resume();
    return;
  }
  audio = new AudioContext();
  master = audio.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(audio.destination);
  noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const osc = audio.createOscillator();
  osc.type = 'sawtooth';
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = audio.createGain();
  gain.gain.value = 0;
  osc.connect(filter).connect(gain).connect(master);
  osc.start();
  engine = { osc, gain };
}

function envelope(volume: number, start: number, time: number): GainNode | null {
  if (!audio || !master) return null;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + time);
  gain.connect(master);
  return gain;
}

function explosion(volume: number): void {
  if (!audio || !noise) return;
  const source = audio.createBufferSource();
  source.buffer = noise;
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, audio.currentTime);
  filter.frequency.exponentialRampToValueAtTime(90, audio.currentTime + 0.6);
  const gain = envelope(0.6 * volume, audio.currentTime, 0.7);
  if (!gain) return;
  source.connect(filter).connect(gain);
  source.start();
  source.stop(audio.currentTime + 0.7);
}

/** Plays a sound; with a position it gets quieter with the distance to the player. */
export function sound(name: SoundName, at?: { x: number; z: number }): void {
  if (!audio || muted) return;
  const { player } = state;
  const distance = at && player ? Math.hypot(at.x - player.x, at.z - player.z) : 0;
  const near = Math.max(0, 1 - distance / 90) ** 1.5;
  if (near < 0.03) return;
  if (name === 'explosion') {
    explosion(near);
    return;
  }
  for (const { type, from, to, time, volume, delay = 0 } of TONES[name] ?? []) {
    const start = audio.currentTime + delay;
    const gain = envelope(volume * near, start, time);
    if (!gain) return;
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + time);
    osc.connect(gain);
    osc.start(start);
    osc.stop(start + time);
  }
}

/** Engine hum of the player's car; `null` turns it off. */
export function engineSound(speed: number | null): void {
  if (!audio || !engine) return;
  engine.gain.gain.setTargetAtTime(speed === null ? 0 : 0.045, audio.currentTime, 0.1);
  engine.osc.frequency.setTargetAtTime(48 + Math.abs(speed ?? 0) * 2.3, audio.currentTime, 0.06);
}
