import { cellAt, type Grid } from './grid';
import type { Spot } from './line';

// Heights of a road: what lies under it, how it climbs, where it crosses itself. All rows have one number per knot, `GAP` metres apart.
export const GAP = 2;
const CLIMB = 0.15; // metres up per metre of road
const BAND = [-19, -13, -6.5, 0, 6.5, 13, 19] as const; // sideways places where the ground is measured
const CLEAR = 13.6; // height between two crossing roads: the camera has to fit under the upper one
const CEILING = 46;
/** A piece without road between two knots. */
export interface Cut { from: number; to: number }
export interface Crossing { a: number; b: number; sin: number }

export const wrap = (i: number, n: number): number => ((i % n) + n) % n;
export const at = <T>(row: ArrayLike<T>, i: number): T => row[wrap(i, row.length)] as T;

export function heading(path: readonly Spot[], i: number, reach = 3): number {
  const [a, b] = [at(path, i - reach), at(path, i + reach)];
  return Math.atan2(b.z - a.z, b.x - a.x);
}
/** How much the road turns between two knots, in degrees. */
export function turning(path: readonly Spot[], from: number, to: number): number {
  let sum = 0;
  let worst = 0;
  for (let i = from; i < to; i += 3) {
    const d = heading(path, i + 3) - heading(path, i);
    sum += Math.atan2(Math.sin(d), Math.cos(d));
    worst = Math.max(worst, Math.abs(sum));
  }
  return (worst * 180) / Math.PI;
}

/** Highest thing under the road, and separately the thin ones it could leap over. */
export function groundUnder(path: readonly Spot[], grid: Grid): { ground: number[]; hurdle: number[] } {
  const [ground, hurdle]: [number[], number[]] = [[], []];
  path.forEach((p, i) => {
    const h = heading(path, i);
    let [top, thin] = [0, 0];
    for (const o of BAND) {
      const c = cellAt(p.x - Math.sin(h) * o, p.z + Math.cos(h) * o);
      if (c < 0) continue;
      top = Math.max(top, grid.height[c] as number);
      thin = Math.max(thin, grid.hurdle[c] as number);
    }
    ground.push(top);
    hurdle.push(thin);
  });
  return { ground, hurdle };
}

/** Lowest road that stays over `need` and never climbs too steeply. Nothing is passed on over a cut. */
export function drape(need: readonly number[], cuts: readonly Cut[]): number[] {
  const n = need.length;
  const y = [...need];
  const hole = new Uint8Array(n);
  for (const { from, to } of cuts) for (let i = from; i < to; i++) hole[wrap(i, n)] = 1;
  for (let i = 0; i < n * 2; i++) if (!hole[wrap(i, n)]) y[wrap(i + 1, n)] = Math.max(at(y, i + 1), at(y, i) - CLIMB * GAP);
  for (let i = n * 2; i > 0; i--) if (!hole[wrap(i - 1, n)]) y[wrap(i - 1, n)] = Math.max(at(y, i - 1), at(y, i) - CLIMB * GAP);
  for (const { from, to } of cuts) for (let i = from + 1; i < to; i++) y[wrap(i, n)] = at(y, from) + (at(y, to) - at(y, from)) * ((i - from) / (to - from));
  return y;
}

/** Rounds the corners between flat and climbing pieces, never across a cut. */
export function round(y: readonly number[], cuts: readonly Cut[]): number[] {
  const n = y.length;
  const wall = new Uint8Array(n);
  for (const { from, to } of cuts) for (let i = from; i <= to; i++) wall[wrap(i, n)] = 1;
  let now = [...y];
  for (let k = 0; k < 10; k++) now = now.map((v, i) => (wall[i] ? v : (at(now, i - 1) + v * 2 + at(now, i + 1)) / 4));
  return now;
}

/** The platform begins a little before a thing and ends a little behind it, so the road does not cut its edges. */
export function widen(row: readonly number[], reach: number): number[] {
  return row.map((_, i) => {
    let top = 0;
    for (let k = -reach; k <= reach; k++) top = Math.max(top, at(row, i + k));
    return top;
  });
}

const EACH = 3;
/** Places where the road crosses itself. */
export function crossings(path: readonly Spot[]): Crossing[] {
  const n = Math.floor(path.length / EACH);
  const knot = (i: number): Spot => path[(i % n) * EACH] as Spot;
  const found: Crossing[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [a, b, c, d] = [knot(i), knot(i + 1), knot(j), knot(j + 1)];
    const [rx, rz, sx, sz] = [b.x - a.x, b.z - a.z, d.x - c.x, d.z - c.z];
    const across = rx * sz - rz * sx;
    if (!across) continue;
    const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / across;
    const u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / across;
    if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    found.push({ a: Math.round((i + t) * EACH), b: Math.round((j + u) * EACH), sin: Math.abs(across) / (Math.hypot(rx, rz) * Math.hypot(sx, sz)) });
  }
  return found;
}

/** Knots to both sides of a crossing where the two roads lie over each other. */
export const overlap = ({ sin }: Crossing): number => Math.ceil((22 + 22 * Math.sqrt(1 - sin * sin)) / Math.max(0.35, sin) / GAP);

const top = (y: readonly number[], middle: number, reach: number, pick: (...v: number[]) => number): number => {
  let best = at(y, middle);
  for (let k = -reach; k <= reach; k++) best = pick(best, at(y, middle + k));
  return best;
};

/** Lifts one of the two roads at every crossing. Tries every choice of the upper one and keeps the flattest; null when there is no room to climb. */
export function bridge(need: readonly number[], crosses: readonly Crossing[]): number[] | null {
  let best: number[] | null = null;
  let least = Infinity;
  const few = crosses.slice(0, 5);
  for (let choice = 0; choice < 2 ** few.length; choice++) {
    const lifted = [...need];
    let fits = false;
    for (let k = 0; k < 8 && !fits; k++) {
      const y = drape(lifted, []);
      fits = true;
      few.forEach((cross, c) => {
        const [upper, lower] = (choice >> c) & 1 ? [cross.a, cross.b] : [cross.b, cross.a];
        const reach = overlap(cross);
        const wanted = top(y, lower, reach, Math.max) + CLEAR;
        if (top(y, upper, reach, Math.min) >= wanted - 0.2) return;
        fits = false;
        for (let i = -reach; i <= reach; i++) lifted[wrap(upper + i, need.length)] = Math.max(at(lifted, upper + i), wanted);
      });
    }
    const y = drape(lifted, []);
    const sum = y.reduce((s, v) => s + v, 0);
    if (fits && Math.max(...y) < CEILING && sum < least) [best, least] = [lifted, sum];
  }
  return best;
}
