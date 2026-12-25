import { RATE, dice, filter } from './synth';

// How the engine of every car sounds. A loop of explosions in the cylinders is made once and then played faster and slower.
interface Motor {
  fires: readonly number[]; // strength of every explosion in one turn; uneven ones burble
  turns: number; // per second when the loop plays at its own speed
  pipe: number; // Hz the exhaust rings at
  rough: number; // clatter, 0..1
  whine?: readonly [times: number, volume: number]; // turbine or electric motor: how many times faster than the turns
  volume: number;
}

export const MOTORS: Record<string, Motor> = {
  Speedster: { fires: [1, 0.7, 0.95, 0.6, 1, 0.8, 0.55, 0.9], turns: 22, pipe: 130, rough: 0.25, whine: [57, 0.05], volume: 1 },
  Tank: { fires: [1, 0.85, 1, 0.85, 1, 0.85], turns: 12, pipe: 68, rough: 0.7, volume: 1.15 },
  Nightrider: { fires: [0.25, 0.25], turns: 40, pipe: 90, rough: 0.05, whine: [9, 0.5], volume: 0.8 },
  Drifter: { fires: [1, 0.9, 1, 0.9], turns: 36, pipe: 210, rough: 0.2, whine: [31, 0.07], volume: 0.9 },
  Pirate: { fires: [1, 0.25, 0.8, 0.25], turns: 15, pipe: 96, rough: 0.55, volume: 1.05 },
  Cute: { fires: [1, 0.85], turns: 34, pipe: 340, rough: 0.12, volume: 0.75 },
  Rebel: { fires: [1, 0.7, 0.9, 0.65, 1, 0.6], turns: 19, pipe: 104, rough: 0.4, volume: 1 },
  Military: { fires: [1, 0.95, 1, 0.95, 1, 0.95], turns: 16, pipe: 84, rough: 0.55, whine: [44, 0.06], volume: 1.05 },
};
const TURNS = 24; // in one loop

/** A loop without a seam: what rings over its end goes on at its beginning. */
export function motorLoop({ fires, turns, pipe, rough, whine }: Motor): Float32Array<ArrayBuffer> {
  const count = Math.round((TURNS / turns) * RATE);
  const out = new Float32Array(count);
  const random = dice(fires.length * 31 + Math.round(pipe));
  const step = count / (TURNS * fires.length);
  const ring = Math.round(RATE * 0.05);
  for (let k = 0; k < TURNS * fires.length; k++) {
    const at = Math.round((k + (random() - 0.5) * 0.07) * step);
    const power = (fires[k % fires.length] as number) * (0.88 + random() * 0.24);
    const rasp = filter();
    for (let i = 0; i < ring; i++) {
      const t = i / RATE;
      const body = Math.sin(t * pipe * Math.PI * 2) * Math.exp(-t * 70) + 0.5 * Math.sin(t * pipe * 2.37 * Math.PI * 2) * Math.exp(-t * 110);
      const clatter = rasp(random() * 2 - 1, 1900, 0.8).band * Math.exp(-t * 260) * rough * 2.4;
      const place = (((at + i) % count) + count) % count;
      out[place] = (out[place] as number) + (body + clatter) * power * Math.min(1, i / 12);
    }
  }
  if (whine) {
    const waves = Math.round(TURNS * whine[0]); // whole waves, so the loop closes
    for (let i = 0; i < count; i++) {
      const p = (i / count) * waves * Math.PI * 2;
      out[i] = (out[i] as number) + (Math.sin(p) + 0.45 * Math.sin(p * 2 + 0.6) + 0.2 * Math.sin(p * 3)) * whine[1];
    }
  }
  const peak = out.reduce((most, v) => Math.max(most, Math.abs(v)), 0.001);
  return out.map((v) => Math.tanh((v / peak) * 1.8) * 0.8);
}
