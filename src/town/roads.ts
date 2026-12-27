import { awayFrom, surfaceOf, turned, without, type Field, type Point, type Surface } from './contour';
import type { Road, TownPlan } from './plans';

// Measures the ground of a town: one field of numbers for all streets, one for the river, and the surfaces that come out of them.
export interface Crossing { x: number; z: number; turn: number } // turn in degrees: along +x is 0
export interface Rect { x: number; z: number; wide: number; deep: number } // its first corner, whole metres
export interface Ground { streets: Surface; grass: Surface; water: Surface; free: (x: number, z: number) => number }

const REACH = 8; // metres around a road in which it matters
const ROUND = 5; // metres of soft corner where two streets meet

/** Round hills in the meadows around the town. */
export function hillAt({ hills }: TownPlan, x: number, z: number): number {
  return hills.reduce((most, [hx, hz, round, high]) => {
    const far = Math.hypot(x - hx, z - hz) / round;
    return far < 1 ? Math.max(most, high * (0.5 + 0.5 * Math.cos(Math.PI * far))) : most;
  }, 0);
}
/** Radius of the square inside of the roundabout. */
export const islandOf = ({ square }: TownPlan): number => square.ring - 3.6;

/** How far every place is from the edge of a road, below zero on it. */
function edgeOf({ points, half }: Road, { x, z, wide, deep }: TownPlan['fine']): Field {
  const at = new Float32Array((wide + 1) * (deep + 1)).fill(REACH);
  for (let s = 0; s + 1 < points.length; s++) {
    const piece = points.slice(s, s + 2) as [Point, Point];
    const range = (a: number, b: number, from: number, most: number): [number, number] => [Math.max(0, Math.floor(Math.min(a, b) - from - half - REACH)), Math.min(most, Math.ceil(Math.max(a, b) - from + half + REACH))];
    const [i0, i1] = range(piece[0].x, piece[1].x, x, wide);
    const [k0, k1] = range(piece[0].z, piece[1].z, z, deep);
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      const n = k * (wide + 1) + i;
      at[n] = Math.min(at[n] as number, awayFrom(piece, x + i, z + k) - half);
    }
  }
  return { x, z, cell: 1, wide, deep, at };
}
/** All streets in one, with round corners where they meet. */
function together(fields: readonly Field[]): Field {
  const [first, ...more] = fields as [Field, ...Field[]];
  const at = first.at.slice();
  for (const other of more) for (let n = 0; n < at.length; n++) {
    const [a, b] = [at[n] as number, other.at[n] as number];
    const near = Math.max(ROUND - Math.abs(a - b), 0) / ROUND;
    at[n] = Math.min(a, b) - (near * near * ROUND) / 4;
  }
  return { ...first, at };
}

/** Streets, water and the grass between them. `spurs` are the ways from the streets to the plots, the plots have a ground of their own. */
export function groundOfTown(plan: TownPlan, spurs: readonly Road[], plots: readonly Rect[]): Ground {
  const { x, z, wide, deep } = plan.fine;
  const [streets, water] = [together([...plan.roads, ...spurs].map((road) => edgeOf(road, plan.fine))), edgeOf(plan.river, plan.fine)];
  const dry = without(streets, [water], 0.5);
  const isPlot = (i: number, k: number): boolean => plots.some((p) => x + i >= p.x && x + i < p.x + p.wide && z + k >= p.z && z + k < p.z + p.deep);
  const grass = without(turned(dry), [water]);
  const at = (one: Field, px: number, pz: number): number => one.at[Math.max(0, Math.min(deep, Math.round(pz - z))) * (wide + 1) + Math.max(0, Math.min(wide, Math.round(px - x)))] as number;
  return {
    streets: surfaceOf(dry, isPlot), water: surfaceOf(water), grass: surfaceOf(grass, isPlot),
    free: (px, pz) => Math.min(at(streets, px, pz), at(water, px, pz), ...plots.map((p) => Math.max(p.x - px, px - p.x - p.wide, p.z - pz, pz - p.z - p.deep))),
  };
}

/** Where a street goes over the river; one street can cross it twice. */
export function bridgesOf({ bridged, river }: TownPlan): Crossing[] {
  return bridged.flatMap(({ points }) => points.flatMap((p, i) => {
    const [a, b] = [points[i - 1], points[i + 1]];
    const far = awayFrom(river.points, p.x, p.z);
    if (!a || !b || far > 3 || awayFrom(river.points, a.x, a.z) < far || awayFrom(river.points, b.x, b.z) <= far) return [];
    let best = p; // the middle of the river, a step along the street from the nearest point
    for (let t = -1; t <= 1; t += 0.05) {
      const to = t < 0 ? a : b;
      const q = { x: p.x + (to.x - p.x) * Math.abs(t), z: p.z + (to.z - p.z) * Math.abs(t) };
      if (awayFrom(river.points, q.x, q.z) < awayFrom(river.points, best.x, best.z)) best = q;
    }
    return [{ x: best.x, z: best.z, turn: (-Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI }];
  }));
}
