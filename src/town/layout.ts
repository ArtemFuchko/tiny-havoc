import { planOf, type Road, type TownId, type TownPlan } from './plans';
import { awayFrom, type Point } from './contour';
import { LARGEST, PARKING } from './places';
import { bridgesOf, groundOfTown, type Crossing, type Ground, type Rect } from './roads';
import { townNow } from './which';

// The plan of the town the player is in: where every plot lies, its way to the street, the ground around. Every plot has room for the largest yard from the beginning. Pure data.
export interface Lot { car: string; x: number; z: number } // the middle of the plot as it was in the beginning, everything on it counts from there
export const LIFT = 0.16; // the ground lies higher than the streets

interface Town { plan: TownPlan; lots: readonly Lot[]; spurs: readonly Road[]; bridges: readonly Crossing[]; ground?: Ground }
const towns = new Map<TownId, Town>();
const rectOf = ({ x, z }: Lot): Rect => ({ x: x + LARGEST.left, z: z + LARGEST.back, wide: LARGEST.right - LARGEST.left, deep: LARGEST.front - LARGEST.back });

function open(id: TownId): Town {
  const known = towns.get(id);
  if (known) return known;
  const plan = planOf(id);
  const lots = plan.homes.map(({ car, x, z }) => ({ car, x: x - (LARGEST.right + LARGEST.left) / 2, z: z - (LARGEST.front + LARGEST.back) / 2 }));
  // From the gate of every plot to its street.
  const spurs = lots.map(({ x, z }, i) => {
    const gate: Point = { x: x + LARGEST.right - 2, z: z + PARKING.z };
    const street = plan.homes[i]?.street.points ?? [];
    const end = street.reduce((best, p) => (p.x > gate.x && Math.abs(p.z - gate.z) < Math.abs(best.z - gate.z) ? p : best), { x: 0, z: Infinity });
    return { points: [gate, end], half: 2.3 };
  });
  const town: Town = { plan, lots, spurs, bridges: bridgesOf(plan) };
  towns.set(id, town);
  return town;
}
const here = (): Town => open(townNow());

/** The cars in the order of their garages, once around the square; it is the same in every town. */
export const ORDER: readonly string[] = planOf('yard').homes.map(({ car }) => car);
export const plan = (): TownPlan => here().plan;
export const square = (): TownPlan['square'] => here().plan.square;
export const lots = (): readonly Lot[] => here().lots;
export const lotOf = (car: string): Lot => lots().find((one) => one.car === car) ?? (lots()[0] as Lot);
export const bridges = (): readonly Crossing[] => here().bridges;
/** Is worked out once, when a town is seen for the first time. */
export function townGround(): Ground {
  const town = here();
  return (town.ground ??= groundOfTown(town.plan, town.spurs, town.lots.map(rectOf)));
}

/** White marks along the streets, away from the corners and the bridges. */
export function dashes(): readonly { x: number; z: number; turn: number }[] {
  const { free } = townGround();
  const { roads, river } = plan();
  return roads.flatMap((road) => {
    const others = [...roads, ...here().spurs].filter((one) => one !== road);
    return road.points.slice(1).flatMap((b, i) => {
      const a = road.points[i] as Point;
      const [x, z] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
      if (i % 2 || road.half < 4 || free(x, z) > 0 || awayFrom(river.points, x, z) < 6 || others.some((o) => awayFrom(o.points, x, z) < o.half + 1.6)) return [];
      return [{ x, z, turn: Math.atan2(b.z - a.z, b.x - a.x) }];
    });
  });
}
