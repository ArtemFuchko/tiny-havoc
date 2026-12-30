import { spot, type Place, type PropName } from '../maps/kit';
import { seeded } from '../maps/textures';
import { awayFrom, type Point } from './contour';
import { LIFT, lots, plan, townGround } from './layout';
import { LARGEST, frontOf, rightOf } from './places';
import type { TownId, TownPlan } from './plans';
import { hillAt, islandOf } from './roads';
import { shopsHere } from './shops';
import { townNow } from './which';

// What always stands in a town besides the plots: benches and lamps of the square, lamps along the streets, houses, alleys and woods, and the meadow on land that has not been bought. Pure data, made once for every town.
export type Things = Map<PropName, Place[]>;
interface OnMeadow { name: PropName; dx: number; dz: number; reach: number; place: Place }
interface Furniture { town: Things; meadows: ReadonlyMap<string, readonly OnMeadow[]> }

/** What a town is planted and built with. */
interface Style {
  houses: readonly PropName[]; deep: number; // metres that they stand in the snow
  lamp: PropName; tree: PropName; young: PropName; bush: PropName; sizes: { tree: number; young: number; bush: number; lamp: number };
  seats: readonly [PropName, PropName]; // in turns around the square
  mark: PropName; marks: readonly (readonly [x: number, z: number, turn: number, size: number])[]; // stands on hills
  lush?: number; // how much more grows here than usual
}
const STYLES: Record<TownId, Style> = {
  yard: { houses: ['cottage', 'villa', 'bakery', 'cottage', 'kiosk', 'villa'], deep: 0, lamp: 'streetlamp', tree: 'tree', young: 'sapling', bush: 'hedge', sizes: { tree: 1, young: 1, bush: 1, lamp: 0.95 }, seats: ['planter', 'parkbench'], mark: 'watertower', marks: [[-142, -112, 30, 2.1], [112, -12, 10, 1.15]] },
  winter: { houses: ['cabin', 'chalet', 'cabin', 'chalet'], deep: 0.22, lamp: 'xlamp', tree: 'fir', young: 'sapling', bush: 'hedge', sizes: { tree: 1.15, young: 1.1, bush: 1, lamp: 1 }, seats: ['parkbench', 'parkbench'], mark: 'watertower', marks: [[-52, -118, 30, 1.7]] },
  jungle: { houses: ['hut', 'stilthouse', 'hut', 'treehouse', 'stilthouse'], deep: 0.05, lamp: 'canelamp', tree: 'jungletree', young: 'bananas', bush: 'hibiscusbush', sizes: { tree: 0.9, young: 0.9, bush: 0.85, lamp: 1.35 }, seats: ['idol', 'parkbench'], mark: 'idol', marks: [[-152, -138, 40, 7], [132, -136, 20, 6], [-120, 126, -30, 5]], lush: 1.4 },
};
const HOUSE = { x: 24, z: 22, reach: 5.5 } as const; // on the meadow of every plot
const STEM = 1.6; // metres that a tree keeps from a fence

const beside = (points: readonly Point[], i: number, side: number): Point => {
  const [a, b] = [points[i - 1], points[i]] as [Point, Point];
  const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return { x: b.x - ((b.z - a.z) / long) * side, z: b.z + ((b.x - a.x) / long) * side };
};

function furnishSquare({ square }: TownPlan, island: number, style: Style, stand: (name: PropName, x: number, z: number, turn?: number, size?: number) => void): void {
  const around = (count: number, from: number, round: number, make: (x: number, z: number, turn: number, i: number) => void): void => {
    for (let i = 0; i < count; i++) {
      const a = ((i + from) / count) * Math.PI * 2;
      make(square.x + Math.cos(a) * round, square.z + Math.sin(a) * round, 180 - (a * 180) / Math.PI, i);
    }
  };
  const winter = townNow() === 'winter';
  around(8, 0.5, island - 3, (x, z, turn, i) => (!winter || i > 1) && stand(style.seats[i % 2] as PropName, x, z, turn));
  around(4, 0.5, island - 0.9, (x, z, turn) => stand(style.lamp, x, z, turn, style.sizes.lamp * (winter ? 0.9 : 1.05)));
  if (winter) {
    // A rink with a snowman and a sledge beside it.
    stand('snowman', square.x + 0.2, square.z + 7.2, -45, 0.8);
    stand('sled', square.x + 10.4, square.z - 1.4, 60, 0.8);
    around(6, 0.25, island - 1.2, (x, z, turn) => stand('fir', x, z, turn, 0.6));
  }
}

function furnish(): Furniture {
  const random = seeded(4711);
  const about = (much: number): number => (random() - 0.5) * 2 * much;
  const now = plan();
  const { square, outer, river, roads, fine } = now;
  const style = STYLES[townNow()];
  const { free } = townGround();
  const town: Things = new Map();
  const stand = (name: PropName, x: number, z: number, turn = 0, size = 1, y = LIFT): void => void town.set(name, [...(town.get(name) ?? []), spot(x, y, z, size, turn)]);
  furnishSquare(now, islandOf(now), style, stand);
  const seen = (x: number, z: number): boolean => x > fine.x + 6 && x < fine.x + fine.wide - 6 && z > fine.z + 6 && z < fine.z + fine.deep - 6;
  // Lamps along the streets, on both sides in turns.
  for (const { points } of new Set([...now.homes.map(({ street }) => street), outer])) for (let i = 5; i < points.length - 5; i += 9) {
    const { x, z } = beside(points, i, i % 2 ? 5.2 : -5.2);
    if (seen(x, z) && free(x, z) > 0.7) stand(style.lamp, x, z, 0, style.sizes.lamp);
  }
  // Houses on the other side of the last street look at it.
  const homes: Point[] = [];
  for (let i = 4; i < outer.points.length - 4; i += 5) {
    const { x, z } = beside(outer.points, i, -(11.5 + about(1.2)));
    const from = outer.points[i] as Point;
    if (Math.abs(from.x - square.x) > 118 || awayFrom(river.points, x, z) < 9 || homes.some((h) => Math.hypot(h.x - x, h.z - z) < 14)) continue;
    homes.push({ x, z });
    stand(style.houses[homes.length % style.houses.length] as PropName, x, z, (Math.atan2(z - from.z, -(x - from.x)) * 180) / Math.PI, 1, LIFT - style.deep);
  }
  for (const [x, z, turn, size] of style.marks) stand(style.mark, x, z, turn, size, LIFT + hillAt(now, x, z) - 0.4);
  // Trees and bushes wherever there is room, a wood around everything.
  const roomy = (x: number, z: number, much: number): boolean =>
    (seen(x, z) ? free(x, z) > much : [outer, river].every((r) => awayFrom(r.points, x, z) > r.half + much + 1)) && Math.hypot(x - square.x, z - square.z) > square.ring + 5
    && homes.every((h) => Math.hypot(h.x - x, h.z - z) > 6.5 + much / 2) && shopsHere().every(({ x: hx, z: hz }) => Math.hypot(hx - x, hz - z) > 8.5);
  const stems: Point[] = [];
  for (const { points, half } of roads) for (let i = 2; i < points.length - 2; i += 3) for (const side of [-7.6, 7.6]) {
    const { x, z } = beside(points, i, side);
    if (half < 4 || Math.abs(x) > 112 || !roomy(x, z, 1.7) || stems.some((s) => Math.hypot(s.x - x, s.z - z) < 7)) continue;
    stems.push({ x, z });
    stand(style.tree, x, z, random() * 360, style.sizes.tree * (0.85 + random() * 0.2));
  }
  const grow = (name: PropName, count: number, reach: number, room: number, apart: number, size: number): void => {
    for (let i = 0; i < count; i++) {
      const [x, z] = [square.x + about(reach), square.z + about(reach * 0.94)];
      if (!roomy(x, z, room) || stems.some((s) => Math.hypot(s.x - x, s.z - z) < apart)) continue;
      stems.push({ x, z });
      stand(name, x, z, random() * 360, size * (0.8 + random() * 0.45));
    }
  };
  const lush = style.lush ?? 1;
  grow(style.tree, 330 * lush, 104, 2.4, 7 / lush, style.sizes.tree);
  grow(style.young, 220 * lush, 98, 1.3, 3, style.sizes.young);
  grow(style.bush, 200 * lush, 98, 1.5, 2.8, style.sizes.bush);
  for (let i = 0; i < 400 * lush; i++) {
    const [a, out] = [random() * Math.PI * 2, 118 + random() ** 1.4 * 95];
    const [x, z] = [Math.cos(a) * out * 1.05, Math.sin(a) * out];
    if (roomy(x, z, 3)) stand(style.tree, x, z, random() * 360, style.sizes.tree * (1 + random() * 0.8), LIFT + hillAt(now, x, z) - 0.1);
  }
  // The meadows of the plots; what stands on bought land goes away.
  const meadows = new Map(lots().map(({ car, x, z }, n) => {
    const list: OnMeadow[] = [];
    const put = (name: PropName, dx: number, dz: number, reach: number, turn: number, size = 1, y = LIFT): void => void list.push({ name, dx, dz, reach, place: spot(x + dx, y, z + dz, size, turn) });
    put(now.homes[n]?.house ?? 'cottage', HOUSE.x, HOUSE.z, HOUSE.reach, random() < 0.5 ? 0 : -90, 1, LIFT - style.deep);
    for (let i = 0; i < 90 && list.length < 24; i++) {
      const [dx, dz] = [LARGEST.left + 1.5 + random() * 41, LARGEST.back + 1.5 + random() * 37];
      if ((dx < 11 && dz < 10) || (dz < 1 && dz > -9) || list.some((o) => Math.hypot(o.dx - dx, o.dz - dz) < o.reach + 3)) continue;
      const kind = random();
      if (kind < 0.55) put(style.tree, dx, dz, STEM, random() * 360, style.sizes.tree * (0.75 + random() * 0.4));
      else if (kind < 0.8) put(style.bush, dx, dz, 1.2, random() * 360, style.sizes.bush);
      else put(style.young, dx, dz, 1.2, random() * 360, style.sizes.young);
    }
    return [car, list] as const;
  }));
  return { town, meadows };
}

const made = new Map<TownId, Furniture>();
function all(): Furniture {
  const known = made.get(townNow()) ?? furnish();
  made.set(townNow(), known);
  return known;
}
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
