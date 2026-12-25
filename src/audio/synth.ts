// Turns a recipe into samples. Plain arithmetic without a browser, so recipes can be rendered to files and looked at.
export const RATE = 32000;

/** One layer of a sound. Noise is filtered around `from`..`to`, a tone slides between them. */
export interface Layer {
  wave: 'sine' | 'triangle' | 'saw' | 'square' | 'noise';
  time: number; // seconds
  volume: number;
  from: number; // Hz
  to?: number;
  at?: number; // seconds after the beginning
  bend?: number; // above 1 the slide happens at the beginning, below 1 at the end
  attack?: number; // seconds to full volume
  fade?: number; // how fast it dies away: 0 stays loud until the end, 5 is a hit
  width?: number; // of the band of noise, 0.3 whistles, 3 is wide
  fm?: readonly [ratio: number, depth: number]; // metal, glass, lasers
  wobble?: readonly [hz: number, depth: number]; // vibrato
  beat?: readonly [hz: number, depth: number]; // tremolo
  drive?: number; // distortion
  low?: number; // lowpass, Hz
}
export interface Recipe { layers: readonly Layer[]; volume: number; echo?: number }

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const shape = (wave: Layer['wave'], phase: number): number => {
  const p = phase - Math.floor(phase);
  if (wave === 'sine') return Math.sin(p * Math.PI * 2);
  if (wave === 'triangle') return 1 - 4 * Math.abs(p - 0.5);
  if (wave === 'square') return Math.tanh(Math.sin(p * Math.PI * 2) * 6); // rounded, a hard edge would ring
  return p < 0.96 ? 1 - (2 * p) / 0.96 : -1 + ((p - 0.96) / 0.04) * 2; // the jump back takes a moment, otherwise it hisses
};

/** State variable filter: gives the low and the band part of a signal. */
export function filter(): (input: number, hz: number, q: number) => { low: number; band: number } {
  let [a, b] = [0, 0];
  return (input, hz, q) => {
    const g = Math.tan((Math.PI * clamp(hz, 20, RATE * 0.45)) / RATE);
    const k = 1 / q;
    const v1 = (a + g * (input - b)) / (1 + g * (g + k));
    const v2 = b + g * v1;
    [a, b] = [2 * v1 - a, 2 * v2 - b];
    return { low: v2, band: v1 * k };
  };
}

function mix(layer: Layer, out: Float32Array, random: () => number): void {
  const { wave, time, volume, from, to = from, at = 0, bend = 1, attack = 0.002, fade = 4, width = 1, fm, wobble, beat, drive = 0, low } = layer;
  const start = Math.round(at * RATE);
  const count = Math.round(time * RATE);
  const [shaper, cut] = [filter(), filter()];
  let phase = 0;
  let second = 0;
  for (let i = 0; i < count && start + i < out.length; i++) {
    const t = i / RATE;
    const share = i / count;
    let hz = from * (to / from) ** (share ** (1 / bend));
    if (wobble) hz *= 1 + wobble[1] * Math.sin(t * wobble[0] * Math.PI * 2);
    let v: number;
    if (wave === 'noise') v = shaper(random() * 2 - 1, hz, 1 / width).band * 1.6;
    else {
      if (fm) {
        second += (hz * fm[0]) / RATE;
        hz += hz * fm[1] * (1 - share) * Math.sin(second * Math.PI * 2);
      }
      phase += hz / RATE;
      v = shape(wave, phase);
    }
    if (drive) v = Math.tanh(v * (1 + drive * 4));
    if (low) v = cut(v, low, 0.8).low;
    if (beat) v *= 1 - beat[1] * (0.5 + 0.5 * Math.sin(t * beat[0] * Math.PI * 2));
    const end = clamp((count - i) / (0.006 * RATE), 0, 1); // no click at the end
    out[start + i] = (out[start + i] as number) + v * volume * Math.min(1, t / attack) * Math.exp(-fade * share) * end;
  }
}

/** The same recipe always gives the same samples. */
export function dice(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function render({ layers, volume, echo = 0 }: Recipe): Float32Array<ArrayBuffer> {
  const length = Math.max(...layers.map(({ at = 0, time }) => at + time));
  const out = new Float32Array(Math.ceil((length + echo * 4) * RATE));
  const random = dice(7);
  for (const layer of layers) mix(layer, out, random);
  // A short echo gives distance to big sounds.
  const delay = Math.round(echo * RATE);
  if (delay) for (let i = delay; i < out.length; i++) out[i] = (out[i] as number) + (out[i - delay] as number) * 0.32;
  const peak = out.reduce((most, v) => Math.max(most, Math.abs(v)), 0.0001);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(((out[i] as number) / peak) * 1.4) * volume * 1.13;
  return out;
}
