import type { WorldId } from '../career/worlds';
import type { PropName } from '../maps/kit';
import { curve, type Point } from './contour';

// The towns on paper: where streets, river and hills run, which car lives where. Pure data; `roads` measures it, `layout` puts houses and trees around it.
export type TownId = WorldId; // every world has a town of its own
export interface Road { points: Point[]; half: number }
export interface Home { car: string; x: number; z: number; house: PropName; street: Road } // the middle of the largest yard, the house on its meadow, the street of its gate
export interface TownPlan {
  square: { x: number; z: number; ring: number }; // ring: radius of the roundabout around it, at the middle of the road
  roads: readonly Road[];
  outer: Road; // goes around the town; its houses look at it, both its ends run into the distance
  river: Road;
  bridged: readonly Road[]; // streets that cross the river
  homes: readonly Home[];
  hills: readonly (readonly [x: number, z: number, round: number, high: number])[];
  fine: { x: number; z: number; wide: number; deep: number }; // ground that is made with fine cells; beyond it streets and river go on as plain ribbons
  zebras: readonly (readonly [x: number, z: number, across: boolean])[];
}

const HALF = 4; // of a street
const road = (half: number, ...points: (readonly [number, number])[]): Road => ({ points: curve(points), half });
const circle = (x: number, z: number, round: number): Road => ({ points: curve(Array.from({ length: 16 }, (_, i): [number, number] => [x + Math.cos((i / 16) * Math.PI * 2) * round, z + Math.sin((i / 16) * Math.PI * 2) * round]), 3, true), half: 3.6 });

/** The summer town: the river runs through its front, a small square in the middle. */
function yard(): TownPlan {
  const left = road(HALF, [-22, -91], [-27, -76], [-27, -56], [-31, -30], [-34, 0], [-30, 30], [-28, 58], [-31, 80], [-38, 93]);
  const middle = road(HALF, [26, -92], [33, -78], [35, -58], [31, -30], [28, 2], [31, 33], [34, 62], [31, 80], [24, 94]);
  const outer = road(HALF, [-190, -70], [-130, -84], [-84, -93], [-40, -90], [0, -93], [44, -90], [82, -90], [96, -77], [97, -52], [93, -26], [94, 6], [98, 36], [99, 64], [94, 86], [76, 94], [36, 92], [0, 96], [-38, 93], [-80, 90], [-130, 76], [-190, 66]);
  const across = road(HALF, [-31, -29], [-12, -31], [8, -30], [31, -29], [60, -25], [94, -27]);
  const joints = [road(3.6, [-34, 0], [-17, 1]), road(3.6, [13, 1], [28, 2]), road(3.6, [-2, -13], [0, -30])];
  return {
    square: { x: -2, z: 1, ring: 14.6 }, roads: [left, middle, outer, across, circle(-2, 1, 14.6), ...joints], outer, bridged: [left, middle, outer],
    river: road(3.3, [-190, -14], [-150, 2], [-120, 14], [-92, 27], [-62, 30], [-30, 30.5], [0, 34], [30, 32], [60, 33], [96, 38], [125, 52], [160, 60], [200, 76]),
    homes: [
      { car: 'Drifter', x: -60, z: 60, house: 'cottage', street: left }, { car: 'Tank', x: -65, z: 0, house: 'bakery', street: left }, { car: 'Pirate', x: -59, z: -58, house: 'villa', street: left }, { car: 'Nightrider', x: 3, z: -61, house: 'kiosk', street: middle },
      { car: 'Cute', x: 65, z: -56, house: 'cottage', street: outer }, { car: 'Speedster', x: 59, z: 4, house: 'villa', street: outer }, { car: 'Military', x: 64, z: 63, house: 'bakery', street: outer }, { car: 'Rebel', x: 2, z: 64, house: 'cottage', street: middle },
    ],
    hills: [[-142, -112, 46, 17], [-20, -152, 40, 12], [92, -140, 44, 16], [158, -34, 40, 14], [150, 122, 46, 13], [22, 150, 40, 10], [-120, 138, 44, 14], [-176, 26, 34, 11]],
    fine: { x: -120, z: -112, wide: 236, deep: 222 },
    zebras: [[-23.5, 1, false], [19.5, 1, false], [-1.3, -20.5, true]],
  };
}

/** The winter town: a frozen river from the mountains runs beside a large square with a rink. */
function winter(): TownPlan {
  const left = road(HALF, [-36, -94], [-33, -78], [-38, -56], [-36, -32], [-33, 0], [-36, 32], [-33, 60], [-36, 80], [-30, 97]);
  const middle = road(HALF, [30, -94], [27, -76], [31, -56], [31, -30], [31, 2], [30, 34], [33, 62], [29, 80], [32, 97]);
  const outer = road(HALF, [-200, -58], [-140, -80], [-92, -92], [-36, -94], [30, -94], [70, -96], [104, -90], [114, -74], [111, -50], [113, -24], [110, 4], [114, 34], [111, 62], [106, 86], [88, 97], [32, 97], [-30, 97], [-72, 92], [-130, 82], [-200, 56]);
  const above = road(HALF, [-36, -32], [-14, -31], [8, -34], [31, -30], [62, -29], [90, -32], [113, -25]);
  const below = road(HALF, [-36, 33], [-16, 36], [6, 33], [30, 35]);
  return {
    square: { x: -1, z: 1, ring: 20.4 }, roads: [left, middle, outer, above, below, circle(-1, 1, 20.4), road(3.6, [-34, 0], [-22, 1]), road(3.6, [20, 1], [31, 2]), road(3.6, [-1, -20], [0, -32])], outer, bridged: [outer, above],
    river: road(3.6, [36, -210], [48, -160], [40, -124], [47, -92], [44, -62], [48, -30], [43, 2], [47, 34], [44, 62], [50, 92], [44, 124], [58, 160], [70, 210]),
    homes: [
      { car: 'Drifter', x: -68, z: 63, house: 'cabin', street: left }, { car: 'Tank', x: -69, z: 1, house: 'chalet', street: left }, { car: 'Pirate', x: -71, z: -61, house: 'cabin', street: left }, { car: 'Nightrider', x: -4, z: -63, house: 'chalet', street: middle },
      { car: 'Cute', x: 79, z: -61, house: 'chalet', street: outer }, { car: 'Speedster', x: 78, z: 3, house: 'cabin', street: outer }, { car: 'Military', x: 78, z: 65, house: 'chalet', street: outer }, { car: 'Rebel', x: -2, z: 66, house: 'cabin', street: middle },
    ],
    hills: [[-150, -118, 60, 30], [-70, -168, 56, 27], [120, -168, 62, 32], [176, -66, 50, 22], [176, 90, 52, 18], [110, 160, 46, 14], [-20, 158, 44, 12], [-128, 142, 50, 16], [-186, 10, 40, 16]],
    fine: { x: -126, z: -114, wide: 254, deep: 226 },
    zebras: [[-28.8, 0.6, false], [26.4, 1.5, false], [-0.6, -26.2, true]],
  };
}
/** The jungle town: a wide river winds behind it, all streets are bent, a flower grows in the middle. */
function jungle(): TownPlan {
  const left = road(HALF, [-29, -94], [-35, -78], [-32, -57], [-36, -32], [-34, 0], [-30, 30], [-36, 58], [-33, 80], [-37, 97]);
  const middle = road(HALF, [30, -95], [33, -78], [28, -57], [32, -31], [30, 2], [34, 34], [29, 60], [33, 80], [27, 97]);
  const outer = road(HALF, [-195, -92], [-135, -78], [-88, -94], [-29, -94], [30, -95], [66, -90], [94, -94], [101, -76], [97, -50], [100, -28], [95, 4], [101, 34], [97, 62], [100, 84], [82, 98], [27, 97], [-37, 97], [-80, 93], [-130, 76], [-195, 88]);
  const below = road(HALF, [-30, 32], [-12, 35], [10, 31], [34, 34], [64, 30], [100, 33]);
  return {
    square: { x: -1, z: 0, ring: 17.4 }, roads: [left, middle, outer, below, circle(-1, 0, 17.4), road(3.6, [-34, 0], [-18.6, 0]), road(3.6, [16.6, 0], [30, 2]), road(3.6, [-1, 17], [0, 33])], outer, bridged: [left, middle, outer],
    river: road(4.2, [-205, -8], [-160, -30], [-122, -38], [-88, -30], [-60, -33], [-34, -30], [0, -33], [31, -30], [62, -33], [98, -29], [132, -40], [168, -24], [210, -36]),
    homes: [
      { car: 'Drifter', x: -66, z: 63, house: 'hut', street: left }, { car: 'Tank', x: -65, z: 1, house: 'stilthouse', street: left }, { car: 'Pirate', x: -62, z: -64, house: 'hut', street: left }, { car: 'Nightrider', x: 0, z: -64, house: 'stilthouse', street: middle },
      { car: 'Cute', x: 67, z: -64, house: 'hut', street: outer }, { car: 'Speedster', x: 64, z: 1, house: 'stilthouse', street: outer }, { car: 'Military', x: 66, z: 64, house: 'hut', street: outer }, { car: 'Rebel', x: -1, z: 65, house: 'stilthouse', street: middle },
    ],
    hills: [[-152, -138, 52, 24], [-60, -166, 54, 22], [44, -172, 58, 28], [134, -138, 48, 20], [176, 42, 46, 16], [150, 134, 48, 14], [58, 162, 46, 12], [-44, 164, 46, 15], [-134, 142, 48, 18], [-176, 34, 30, 9]],
    fine: { x: -124, z: -116, wide: 244, deep: 232 },
    zebras: [[-26.4, 0, false], [23.4, 1.1, false], [-0.7, 25.8, true]],
  };
}
const PLANS: Record<TownId, () => TownPlan> = { yard, winter, jungle };
const drawn = new Map<TownId, TownPlan>();
export function planOf(id: TownId): TownPlan {
  const known = drawn.get(id) ?? PLANS[id]();
  drawn.set(id, known);
  return known;
}
