// The way every sound takes: its own volume and side, a compressor that keeps a crowd of explosions together, the switch of the player.
const KEY = 'tiny-havoc-muted';
const LOUD = 0.9;

export interface Desk { context: AudioContext; in: AudioNode }
let desk: (Desk & { master: GainNode }) | null = null;
let muted = false;
try {
  muted = localStorage.getItem(KEY) === '1';
} catch {
  // Storage is blocked, start with sound.
}

export const isMuted = (): boolean => muted;
export const mixer = (): Desk | null => desk;

export function toggleMute(): void {
  muted = !muted;
  desk?.master.gain.setTargetAtTime(muted ? 0 : LOUD, desk.context.currentTime, 0.03);
  try {
    localStorage.setItem(KEY, muted ? '1' : '0');
  } catch {
    // Not remembered, that is fine.
  }
}

/** Browsers allow sound only after a tap or a key. Phones take it away again after a call, so every tap asks for it. */
export function wakeMixer(onFirst: () => void): void {
  if (desk) {
    if (desk.context.state !== 'running' && !document.hidden) void desk.context.resume();
    return;
  }
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = muted ? 0 : LOUD;
  const press = context.createDynamicsCompressor();
  Object.entries({ threshold: -16, knee: 12, ratio: 5, attack: 0.004, release: 0.16 } as const).forEach(([key, value]) => (press[key as 'ratio'].value = value));
  press.connect(master).connect(context.destination);
  desk = { context, in: press, master };
  document.addEventListener('visibilitychange', () => void (document.hidden ? context.suspend() : context.resume()));
  onFirst();
}

export function bufferOf(context: AudioContext, samples: Float32Array<ArrayBuffer>, rate: number): AudioBuffer {
  const buffer = context.createBuffer(1, samples.length, rate);
  buffer.copyToChannel(samples, 0);
  return buffer;
}
