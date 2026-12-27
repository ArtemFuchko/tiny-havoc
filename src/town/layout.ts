import { spot, type Place, type PropName } from '../maps/kit';
import { seeded } from '../maps/textures';
import { awayFrom, type Point } from './contour';
import { frontOf, LARGEST, PARKING, rightOf } from './places';
import { BRIDGES, FINE, ISLAND, LEFT, MIDDLE, OUTER, RIVER, ROADS, SQUARE, groundOfTown, hillAt, type Ground, type Rect, type Road } from './roads';

// The plan of the town: eight plots around the square, winding streets and a river between them. Every plot has room for the largest yard from the beginning; what is not bought yet is a meadow with trees and a house. Pure data.
export { SQUARE } from './roads';
export interface Lot { car: string; x: number; z: number } // the middle of the plot as it was in the beginning, everything on it counts from there

export const LIFT = 0.16; // the ground lies higher than the streets
/** The cars in the order of their garages, once around the square, with the middle of their largest yard and the house on the meadow. */
const AROUND: readonly (readonly [car: string, x: number, z: number, house: PropName, street: Road])[] = [
  ['Drifter', -60, 60, 'cottage', LEFT], ['Tank', -65, 0, 'bakery', LEFT], ['Pirate', -59, -58, 'villa', LEFT], ['Nightrider', 3, -61, 'kiosk', MIDDLE],
  ['Cute', 65, -56, 'cottage', OUTER], ['Speedster', 59, 4, 'villa', OUTER], ['Military', 64, 63, 'bakery', OUTER], ['Rebel', 2, 64, 'cottage', MIDDLE],
];
export const ORDER = AROUND.map(([car]) => car);
const PLAN: readonly Lot[] = AROUND.map(([car, x, z]) => ({ car, x: x - (LARGEST.right + LARGEST.left) / 2, z: z - (LARGEST.front + LARGEST.back) / 2 }));
export const lots = (): readonly Lot[] => PLAN;
export const lotOf = (car: string): Lot => PLAN.find((one) => one.car === car) ?? (PLAN[0] as Lot);
const rectOf = ({ x, z }: Lot): Rect => ({ x: x + LARGEST.left, z: z + LARGEST.back, wide: LARGEST.right - LARGEST.left, deep: LARGEST.front - LARGEST.back });

/** From the gate of every plot to its street. */
const SPURS: readonly Road[] = PLAN.map(({ x, z }, i) => {
  const street = (AROUND[i]?.[4] as Road).points;
  const gate: Point = { x: x + LARGEST.right - 2, z: z + PARKING.z };
  const end = street.reduce((best, p) => (p.x > gate.x && Math.abs(p.z - gate.z) < Math.abs(best.z - gate.z) ? p : best), { x: 0, z: Infinity });
  return { points: [gate, end], half: 2.3 };
});
let ground: Ground | null = null;
/** Is worked out once, when the town is seen for the first time. */
export const townGround = (): Ground => (ground ??= groundOfTown(SPURS, PLAN.map(rectOf)));

/** White marks along the streets, away from the corners and the bridges. */
export function dashes(): readonly { x: number; z: number; turn: number }[] {
  const { free } = townGround();
  return ROADS.flatMap((road) => {
    const others = [...ROADS, ...SPURS].filter((one) => one !== road);
    return road.points.slice(1).flatMap((b, i) => {
      const a = road.points[i] as Point;
      const [x, z] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
      if (i % 2 || road.half < 4 || free(x, z) > 0 || awayFrom(RIVER.points, x, z) < 6 || others.some((o) => awayFrom(o.points, x, z) < o.half + 1.6)) return [];
      return [{ x, z, turn: Math.atan2(b.z - a.z, b.x - a.x) }];
    });
  });
}

// ---------- what stands there ----------
type Things = Map<PropName, Place[]>;
const HOUSE = { x: 24, z: 22, reach: 5.5 } as const; // on the meadow of every plot
const STEM = 1.6; // metres that a tree keeps from a fence

function furnish(): { town: Things; meadows: Map<string, { name: PropName; dx: number; dz: number; reach: number; place: Place }[]> } {
  const random = seeded(4711);
  const about = (much: number): number => (random() - 0.5) * 2 * much;
  const { free } = townGround();
  const town: Things = new Map();
  const stand = (name: PropName, x: number, z: number, turn = 0, size = 1, y = LIFT): void => void town.set(name, [...(town.get(name) ?? []), spot(x, y, z, size, turn)]);
  // The square: a wide round place, benches and flowers around whatever stands in its middle.
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const [c, s, turn] = [Math.cos(a), Math.sin(a), 180 - (a * 180) / Math.PI];
    if (i % 2) stand('parkbench', SQUARE.x + c * (ISLAND - 3.4), SQUARE.z + s * (ISLAND - 3.4), turn);
    else stand('planter', SQUARE.x + c * (ISLAND - 2.6), SQUARE.z + s * (ISLAND - 2.6), turn);
  }
  for (const [dx, dz] of [[-6.4, -6.4], [6.4, -6.4], [6.4, 6.4], [-6.4, 6.4]] as const) stand('streetlamp', SQUARE.x + dx * 1.12, SQUARE.z + dz * 1.12);
  stand('podium', SQUARE.x, SQUARE.z);
  // Shops look at the roundabout from its four corners.
  for (const [x, z, name, turn] of [[-23, -19.5, 'bakery', -45], [18.5, -20, 'kiosk', -135], [-22, 20.5, 'cottage', 45], [18.5, 20.5, 'villa', 135]] as const) stand(name, x, z, turn);
  // Lamps along the streets, on both sides in turns.
  for (const road of [LEFT, MIDDLE, OUTER]) for (let i = 5; i < road.points.length - 5; i += 9) {
    const [a, b] = [road.points[i - 1], road.points[i]] as [Point, Point];
    const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const side = i % 2 ? 5.2 : -5.2;
    const [x, z] = [b.x - ((b.z - a.z) / long) * side, b.z + ((b.x - a.x) / long) * side];
    if (free(x, z) > 0.7 && Math.abs(x) < 112 && Math.abs(z) < 104) stand('streetlamp', x, z, 0, 0.95);
  }
  // Houses on the other side of the last street look at it.
  const HOUSES: readonly PropName[] = ['cottage', 'villa', 'bakery', 'cottage', 'kiosk', 'villa'];
  const homes: Point[] = [];
  for (let i = 4; i < OUTER.points.length - 4; i += 5) {
    const [a, b] = [OUTER.points[i - 1], OUTER.points[i]] as [Point, Point];
    const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [ox, oz] = [(b.z - a.z) / long, -(b.x - a.x) / long]; // away from the town, which lies on the right of the street
    const out = 11.5 + about(1.2);
    const [x, z] = [b.x + ox * out, b.z + oz * out];
    if (Math.abs(b.x) > 104 || awayFrom(RIVER.points, x, z) < 9 || homes.some((h) => Math.hypot(h.x - x, h.z - z) < 14)) continue;
    homes.push({ x, z });
    stand(HOUSES[homes.length % HOUSES.length] as PropName, x, z, (Math.atan2(oz, -ox) * 180) / Math.PI);
  }
  stand('watertower', -142, -112, 30, 2.1, LIFT + 16.6);
  stand('watertower', 112, -12, 10, 1.15);
  // Trees and bushes wherever there is room, a wood around everything.
  const roomy = (x: number, z: number, much: number): boolean => {
    const inside = x > FINE.x + 4 && x < FINE.x + FINE.wide - 4 && z > FINE.z + 4 && z < FINE.z + FINE.deep - 4;
    return (inside ? free(x, z) > much : [OUTER, RIVER].every((r) => awayFrom(r.points, x, z) > r.half + much + 1)) && Math.hypot(x - SQUARE.x, z - SQUARE.z) > 20
      && homes.every((h) => Math.hypot(h.x - x, h.z - z) > 6.5 + much / 2) && [[-23, -19.5], [18.5, -20], [-22, 20.5], [18.5, 20.5]].every(([hx = 0, hz = 0]) => Math.hypot(hx - x, hz - z) > 6.5);
  };
  const stems: Point[] = [];
  // An alley along every street, on both sides.
  for (const road of ROADS) for (let i = 2; i < road.points.length - 2; i += 3) for (const side of [-7.6, 7.6]) {
    const [a, b] = [road.points[i - 1], road.points[i]] as [Point, Point];
    const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [x, z] = [b.x - ((b.z - a.z) / long) * side, b.z + ((b.x - a.x) / long) * side];
    if (road.half < 4 || Math.abs(x) > 112 || !roomy(x, z, 1.7) || stems.some((s) => Math.hypot(s.x - x, s.z - z) < 7)) continue;
    stems.push({ x, z });
    stand('tree', x, z, random() * 360, 0.85 + random() * 0.2);
  }
  const grow = (name: PropName, count: number, reach: number, room: number, apart: number, size: number): void => {
    for (let i = 0; i < count; i++) {
      const [x, z] = [SQUARE.x + about(reach), SQUARE.z + about(reach * 0.94)];
      if (!roomy(x, z, room) || stems.some((s) => Math.hypot(s.x - x, s.z - z) < apart)) continue;
      stems.push({ x, z });
      stand(name, x, z, random() * 360, size * (0.8 + random() * 0.45));
    }
  };
  grow('tree', 330, 104, 2.4, 7, 1);
  grow('sapling', 220, 98, 1.3, 3, 1);
  grow('hedge', 200, 98, 1.5, 2.8, 1);
  for (let i = 0; i < 400; i++) {
    const [a, out] = [random() * Math.PI * 2, 118 + random() ** 1.4 * 95];
    const [x, z] = [Math.cos(a) * out * 1.05, Math.sin(a) * out];
    if (roomy(x, z, 3)) stand('tree', x, z, random() * 360, 1 + random() * 0.8, LIFT + hillAt(x, z) - 0.1);
  }
  // The meadows of the plots; what stands on bought land goes away.
  const meadows = new Map(PLAN.map(({ car, x, z }, n) => {
    const list: { name: PropName; dx: number; dz: number; reach: number; place: Place }[] = [];
    const put = (name: PropName, dx: number, dz: number, reach: number, turn: number, size = 1): void => void list.push({ name, dx, dz, reach, place: spot(x + dx, LIFT, z + dz, size, turn) });
    put(AROUND[n]?.[3] ?? 'cottage', HOUSE.x, HOUSE.z, HOUSE.reach, random() < 0.5 ? 0 : -90);
    for (let i = 0; i < 90 && list.length < 24; i++) {
      const [dx, dz] = [LARGEST.left + 1.5 + random() * 41, LARGEST.back + 1.5 + random() * 37];
      if ((dx < 11 && dz < 10) || (dz < 1 && dz > -9) || list.some((o) => Math.hypot(o.dx - dx, o.dz - dz) < o.reach + 3)) continue;
      const kind = random();
      if (kind < 0.55) put('tree', dx, dz, STEM, random() * 360, 0.75 + random() * 0.4);
      else put(kind < 0.8 ? 'hedge' : 'sapling', dx, dz, 1.2, random() * 360);
    }
    return [car, list] as const;
  }));
  return { town, meadows };
}
let furniture: ReturnType<typeof furnish> | null = null;
const all = (): ReturnType<typeof furnish> => (furniture ??= furnish());
/** What never changes: lamps, the square, houses, the woods around the town. */
export const furnitureOf = (): ReadonlyMap<PropName, readonly Place[]> => all().town;
/** What still stands on the land of a plot that has not been bought. */
export function besides(car: string, land: number): ReadonlyMap<PropName, readonly Place[]> {
  const left: Things = new Map();
  for (const { name, dx, dz, reach, place } of all().meadows.get(car) ?? []) {
    if (dx < rightOf(land) + reach + 0.6 && dz < frontOf(land) + reach + 0.6) continue;
    left.set(name, [...(left.get(name) ?? []), place]);
  }
  return left;
}
export const bridges = BRIDGES;
