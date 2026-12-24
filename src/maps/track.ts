import { CatmullRomCurve3, Vector3 } from 'three';
import { clamp } from '../core/math';

// Track layout only: where the road goes. How it looks lives in circuit.ts.
export const TRACK_WIDTH = 26;
export const CURB_WIDTH = 1.7;
export const RAIL = 17.6; // guardrail distance from the centre line
export const WALL = RAIL - 1.7; // how far a car centre can get
export const GRASS = TRACK_WIDTH / 2 + CURB_WIDTH; // past this the car slows down
const SCALE = 1.5;

/** Stadium oval driven clockwise: long straight, U-turn, back straight with a gentle S, U-turn. */
const LAYOUT: readonly (readonly [number, number])[] = [
  [0, -32], [30, -32], [60, -32], [84, -32],
  [104, -26], [117, -11], [119, 7], [109, 24], [91, 33],
  [66, 34], [42, 31], [20, 25], [-4, 25], [-26, 31], [-50, 34], [-76, 33],
  [-98, 29], [-114, 15], [-119, -3], [-112, -20], [-96, -30],
  [-76, -32], [-50, -32], [-25, -32],
];

const curve = new CatmullRomCurve3(LAYOUT.map(([x, z]) => new Vector3(x * SCALE, 0, z * SCALE)), true, 'centripetal');
curve.arcLengthDivisions = 2000;

export const TRACK_LENGTH = curve.getLength();
const SAMPLES = Math.round(TRACK_LENGTH);
const STEP = TRACK_LENGTH / SAMPLES;

export interface TrackSample { x: number; z: number; tx: number; tz: number }
const samples: TrackSample[] = Array.from({ length: SAMPLES }, (_, i) => {
  const p = curve.getPointAt(i / SAMPLES);
  const t = curve.getTangentAt(i / SAMPLES);
  return { x: p.x, z: p.z, tx: t.x, tz: t.z };
});

const wrap = (i: number): number => ((i % SAMPLES) + SAMPLES) % SAMPLES;
const sampleAt = (i: number): TrackSample => samples[wrap(i)] as TrackSample;

/** Point on the centre line, `metres` after the start line (negative is before it). */
export function pointAt(metres: number): TrackSample {
  const f = metres / STEP;
  const i = Math.floor(f);
  const a = sampleAt(i);
  const b = sampleAt(i + 1);
  const k = f - i;
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, tx: a.tx + (b.tx - a.tx) * k, tz: a.tz + (b.tz - a.tz) * k };
}

export const headingAt = (metres: number): number => {
  const p = pointAt(metres);
  return Math.atan2(-p.tz, p.tx);
};

export const indexAt = (metres: number): number => wrap(Math.round(metres / STEP));

export interface TrackSpot extends TrackSample { sample: number; offset: number; along: number }

/** Nearest place on the centre line. Searches around the previous index, so it is cheap and never jumps across the infield. */
export function locate(x: number, z: number, near: number): TrackSpot {
  let best = near;
  let bestDistance = Infinity;
  for (let i = near - 12; i <= near + 12; i++) {
    const s = sampleAt(i);
    const d = (x - s.x) ** 2 + (z - s.z) ** 2;
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  }
  const s = sampleAt(best);
  const dx = x - s.x;
  const dz = z - s.z;
  const ahead = clamp(dx * s.tx + dz * s.tz, -STEP, STEP);
  return { ...s, sample: wrap(best), offset: dz * s.tx - dx * s.tz, along: wrap(best) * STEP + ahead };
}

/** Distance from any point of the map to the centre line, for placing scenery. */
export function distanceToTrack(x: number, z: number): number {
  let best = Infinity;
  for (const s of samples) best = Math.min(best, (x - s.x) ** 2 + (z - s.z) ** 2);
  return Math.sqrt(best);
}
