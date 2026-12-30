import { keep, recall } from '../platform/keep';

// The way every sound takes: its own volume and side, a compressor that keeps a crowd of explosions together, the switch of the player.
const KEY = 'tiny-havoc-muted';
const LOUD = 0.9;
const [CLEAR, DULL] = [20000, 750]; // hertz that still get through

export interface Desk { context: AudioContext; in: AudioNode }
let desk: (Desk & { master: GainNode; veil: BiquadFilterNode }) | null = null;
let muted = recall(KEY) === '1';
const hushed = new Set<string>(); // who else wants silence: the page around the game, a video
const volume = (): number => (muted || hushed.size ? 0 : LOUD);

export const isMuted = (): boolean => muted;
export const mixer = (): Desk | null => desk;

export function toggleMute(): void {
  muted = !muted;
  desk?.master.gain.setTargetAtTime(volume(), desk.context.currentTime, 0.03);
  keep(KEY, muted ? '1' : '0');
}
/** Silence for a while, whatever the player has chosen. */
export function hush(why: string, yes: boolean): void {
  if (yes) hushed.add(why);
  else hushed.delete(why);
  desk?.master.gain.setTargetAtTime(volume(), desk.context.currentTime, 0.03);
}

/** Browsers allow sound only after a tap or a key. Phones take it away again after a call, so every tap asks for it. */
export function wakeMixer(onFirst: () => void): void {
  if (desk) {
    if (desk.context.state !== 'running' && !document.hidden) void desk.context.resume();
    return;
  }
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = volume();
  const press = context.createDynamicsCompressor();
  Object.entries({ threshold: -16, knee: 12, ratio: 5, attack: 0.004, release: 0.16 } as const).forEach(([key, value]) => (press[key as 'ratio'].value = value));
  const veil = context.createBiquadFilter();
  Object.assign(veil, { type: 'lowpass' });
  veil.frequency.value = CLEAR;
  press.connect(veil).connect(master).connect(context.destination);
  desk = { context, in: press, master, veil };
  document.addEventListener('visibilitychange', () => void (document.hidden ? context.suspend() : context.resume()));
  onFirst();
}

let veiled = 0;
/** Everything sounds as if from far away, 0 to 1, for moments when time almost stands still. */
export function dull(share: number): void {
  if (!desk || Math.abs(share - veiled) < 0.02) return;
  veiled = share;
  desk.veil.frequency.setTargetAtTime(CLEAR * (DULL / CLEAR) ** share, desk.context.currentTime, share ? 0.05 : 0.09); // the shot itself is still heard clearly
}

export function bufferOf(context: AudioContext, samples: Float32Array<ArrayBuffer>, rate: number): AudioBuffer {
  const buffer = context.createBuffer(1, samples.length, rate);
  buffer.copyToChannel(samples, 0);
  return buffer;
}
