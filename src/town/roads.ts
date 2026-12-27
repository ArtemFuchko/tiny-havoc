import { awayFrom, curve, surfaceOf, turned, without, type Field, type Point, type Surface } from './contour';

// Where the streets and the river of a town run. Pure data; `streets` draws them, `layout` puts plots, houses and trees around them.
export interface Road { points: Point[]; half: number }
export interface Crossing { x: number; z: number; turn: number } // turn in degrees: along +x is 0


const HALF = 4; // of a street
const road = (half: number, ...points: (readonly [number, number])[]): Road => ({ points: curve(points), half });

/** The square in the middle of the roundabout. */
export const SQUARE = { x: -2, z: 1 } as const;
const RING = 14.6;
const around = Array.from({ length: 16 }, (_, i): readonly [number, number] => [SQUARE.x + Math.cos((i / 16) * Math.PI * 2) * RING, SQUARE.z + Math.sin((i / 16) * Math.PI * 2) * RING]);

export const LEFT = road(HALF, [-22, -91], [-27, -76], [-27, -56], [-31, -30], [-34, 0], [-30, 30], [-28, 58], [-31, 80], [-38, 93]);
export const MIDDLE = road(HALF, [26, -92], [33, -78], [35, -58], [31, -30], [28, 2], [31, 33], [34, 62], [31, 80], [24, 94]);
export const OUTER = road(HALF, [-190, -70], [-130, -84], [-84, -93], [-40, -90], [0, -93], [44, -90], [82, -90], [96, -77], [97, -52], [93, -26], [94, 6], [98, 36], [99, 64], [94, 86], [76, 94], [36, 92], [0, 96], [-38, 93], [-80, 90], [-130, 76], [-190, 66]);
const ACROSS = road(HALF, [-31, -29], [-12, -31], [8, -30], [31, -29], [60, -25], [94, -27]);
const RINGROAD: Road = { points: curve(around, 3, true), half: 3.6 };
const JOINTS = [road(3.6, [-34, 0], [-17, 1]), road(3.6, [13, 1], [28, 2]), road(3.6, [-2, -13], [0, -30])];
export const RIVER = road(3.3, [-190, -14], [-150, 2], [-120, 14], [-92, 27], [-62, 30], [-30, 30.5], [0, 34], [30, 32], [60, 33], [96, 38], [125, 52], [160, 60], [200, 76]);

/** Round hills in the meadows around the town: middle, radius, height. */
export const HILLS = [[-142, -112, 46, 17], [-20, -152, 40, 12], [92, -140, 44, 16], [158, -34, 40, 14], [150, 122, 46, 13], [22, 150, 40, 10], [-120, 138, 44, 14], [-176, 26, 34, 11]] as const;
export function hillAt(x: number, z: number): number {
  return HILLS.reduce((most, [hx, hz, round, high]) => {
    const far = Math.hypot(x - hx, z - hz) / round;
    return far < 1 ? Math.max(most, high * (0.5 + 0.5 * Math.cos(Math.PI * far))) : most;
  }, 0);
}

export const ROADS: readonly Road[] = [LEFT, MIDDLE, OUTER, ACROSS, RINGROAD, ...JOINTS];
export const ISLAND = RING - 3.6; // radius of the square

/** The part of the ground that is made with fine cells; beyond it streets and river go on as plain ribbons. */
export const FINE = { x: -120, z: -112, wide: 236, deep: 222 } as const;
const REACH = 8; // metres around a road in which it matters

/** How far every place is from the edge of a road, below zero on it. */
function edgeOf({ points, half }: Road): Field {
  const { x, z, wide, deep } = FINE;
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
const ROUND = 5; // metres of soft corner where two streets meet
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

export interface Rect { x: number; z: number; wide: number; deep: number } // its first corner, whole metres
export interface Ground { streets: Surface; grass: Surface; water: Surface; free: (x: number, z: number) => number }
/** Streets, water and the grass between them. `spurs` are the ways from the streets to the plots, the plots have a ground of their own. */
export function groundOfTown(spurs: readonly Road[], plots: readonly Rect[]): Ground {
  const [streets, water] = [together([...ROADS, ...spurs].map(edgeOf)), edgeOf(RIVER)];
  const dry = without(streets, [water], 0.5);
  const { x, z, wide } = FINE;
  const isPlot = (i: number, k: number): boolean => plots.some((p) => x + i >= p.x && x + i < p.x + p.wide && z + k >= p.z && z + k < p.z + p.deep);
  const grass = without(turned(dry), [water]);
  const at = (one: Field, px: number, pz: number): number => one.at[Math.max(0, Math.min(FINE.deep, Math.round(pz - z))) * (wide + 1) + Math.max(0, Math.min(wide, Math.round(px - x)))] as number;
  return {
    streets: surfaceOf(dry, isPlot), water: surfaceOf(water), grass: surfaceOf(grass, isPlot),
    free: (px, pz) => Math.min(at(streets, px, pz), at(water, px, pz), ...plots.map((p) => Math.max(p.x - px, px - p.x - p.wide, p.z - pz, pz - p.z - p.deep))),
  };
}

/** Where a street goes over the river. */
export const BRIDGES: readonly Crossing[] = [LEFT, MIDDLE, OUTER].map(({ points }) => {
  const near = points.map((p, i) => ({ i, far: awayFrom(RIVER.points, p.x, p.z) })).filter(({ i }) => i > 0 && i < points.length - 1).reduce((best, one) => (one.far < best.far ? one : best));
  const [a, p, b] = [points[near.i - 1], points[near.i], points[near.i + 1]] as [Point, Point, Point];
  // The middle of the bridge is the middle of the river, a step along the street from the nearest point.
  let best = p;
  for (let t = -1; t <= 1; t += 0.05) {
    const [from, to] = t < 0 ? [p, a] : [p, b];
    const q = { x: from.x + (to.x - from.x) * Math.abs(t), z: from.z + (to.z - from.z) * Math.abs(t) };
    if (awayFrom(RIVER.points, q.x, q.z) < awayFrom(RIVER.points, best.x, best.z)) best = q;
  }
  return { x: best.x, z: best.z, turn: (-Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI };
});
