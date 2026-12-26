import { spot, type Place, type PropName } from '../maps/kit';
import { seeded } from '../maps/textures';
import { extraOf } from './places';
import { landOf } from './plots';

// The plan of the town: nine blocks with streets between them. Eight blocks have the plot of a car and a house beside it, the one in the middle is the square. The land of the house can be bought for the plot. Pure data.
export interface Block { x: number; z: number } // its middle
export interface Lot extends Block { car: string; house: Block; side: 1 | -1 } // `x`, `z` are the middle of the plot as it was in the beginning, `side` tells on which side of it the house is
/** The cars in the order of their garages, once around the square. */
const AROUND: readonly (readonly [car: string, column: number, row: number, house: PropName, side: 1 | -1])[] = [
  ['Drifter', -1, 1, 'cottage', 1], ['Tank', -1, 0, 'bakery', -1], ['Pirate', -1, -1, 'villa', -1], ['Nightrider', 0, -1, 'kiosk', -1],
  ['Cute', 1, -1, 'cottage', -1], ['Speedster', 1, 0, 'villa', 1], ['Military', 1, 1, 'bakery', 1], ['Rebel', 0, 1, 'cottage', 1],
];
export const ORDER = AROUND.map(([car]) => car);

export const WIDE = 21.8; // of a block along x, with its pavement
export const DEEP = 30.2;
export const STREET = 8;
export const KERB = 0.42;
export const PAVEMENT = 1.9; // with the kerb
export const LIFT = 0.16; // blocks lie higher than the street
const [STEP_X, STEP_Z] = [WIDE + STREET, DEEP + STREET];
const SHIFT = [7, 0, -7] as const; // columns do not lie side by side, so the cross streets are short
const middleOf = (column: number, row: number): Block => ({ x: column * STEP_X, z: row * STEP_Z + (SHIFT[column + 1] ?? 0) });
const HOUSE_DEEP = DEEP - 2 * PAVEMENT - 16; // what the plot leaves of a block

const PLAN: readonly Lot[] = AROUND.map(([car, column, row, , side]) => {
  const { x, z } = middleOf(column, row);
  return { car, x, z: z - (side * HOUSE_DEEP) / 2, house: { x, z: z + side * 8 }, side };
});
/** The plot of a car. More land always opens in front of the garage: where the house was behind it, the garage moves back. */
export function lotOf(car: string): Lot {
  const lot = PLAN.find((one) => one.car === car) ?? (PLAN[0] as Lot);
  return lot.side < 0 ? { ...lot, z: lot.z - extraOf(landOf(lot.car)) } : lot;
}
export const lots = (): Lot[] => ORDER.map(lotOf);
export const SQUARE = middleOf(0, 0);
export const BLOCKS: readonly Block[] = [-1, 0, 1].flatMap((column) => [-1, 0, 1].map((row) => middleOf(column, row)));
/** The town ends with a street, behind it are meadows. */
export const EDGE = { x: 1.5 * WIDE + 2 * STREET, z: 1.5 * DEEP + 2 * STREET + 7 } as const;

/** White marks on the streets: middle x, z and length, along z or along x. */
export const DASHES: readonly (readonly [x: number, z: number, along: 'x' | 'z'])[] = [
  ...[-1.5, -0.5, 0.5, 1.5].flatMap((c) => Array.from({ length: Math.floor((2 * EDGE.z) / 5) }, (_, i) => [c * STEP_X, -EDGE.z + 3 + i * 5, 'z'] as const)),
  ...[-1, 0, 1].flatMap((column) => [-1.5, -0.5, 0.5, 1.5].flatMap((r) => [-2, -1, 0, 1, 2].map((i) => {
    const { x, z } = middleOf(column, 0);
    return [x + i * 4.4, z + r * STEP_Z, 'x'] as const;
  }))),
];
/** Striped ways over the street at the corners of the square. */
export const CROSSINGS: readonly (readonly [x: number, z: number, along: 'x' | 'z'])[] = [
  [-WIDE / 2 - STREET / 2, SQUARE.z - 4, 'x'], [WIDE / 2 + STREET / 2, SQUARE.z + 4, 'x'], [SQUARE.x - 5, -DEEP / 2 - STREET / 2, 'z'], [SQUARE.x + 5, DEEP / 2 + STREET / 2, 'z'],
].map(([x, z, along]) => [x as number, z as number, along as 'x' | 'z'] as const);

const random = seeded(4711);
const about = (much: number): number => (random() - 0.5) * 2 * much;
type Things = Map<PropName, Place[]>;
const things: Things = new Map();
let list = things;
const stand = (name: PropName, x: number, z: number, turn = 0, size = 1, y = LIFT): void => void list.set(name, [...(list.get(name) ?? []), spot(x, y, z, size, turn)]);
const gardens = new Map<string, Things>(); // the house beside every plot and what is around it

function furnishLot({ car, house }: Lot, name: PropName, side: number): void {
  gardens.set(car, (list = new Map()));
  const turn = random() < 0.5 ? 0 : -90; // looks at one of the two streets that the camera sees
  stand(name, house.x - 1.5, house.z, turn);
  stand('tree', house.x - 7, house.z - side * 0.6 + about(1), random() * 360, 0.9 + random() * 0.25);
  stand('tree', house.x + 6.8, house.z + about(1.5), random() * 360, 0.75 + random() * 0.3);
  stand('hedge', house.x + 4, house.z - 3.6, 90);
  stand('sapling', house.x - 5, house.z + 3.4, random() * 360);
  stand(random() < 0.5 ? 'planter' : 'parkbench', house.x + 3.6, house.z + 3.2, -90);
  list = things;
  // Lamps stand at the corners of the pavement.
  for (const [cx, cz] of [[-1, -1], [1, 1]] as const) stand('streetlamp', house.x + cx * (WIDE / 2 - 1.1), house.z + side * 3.9 + (cz < 0 ? 0 : -side * 24), 0, 0.95);
}

function furnishSquare(): void {
  const { x, z } = SQUARE;
  stand('podium', x, z);
  stand('fountain', x, z - 9.4);
  for (const [dx, dz, turn] of [[-6, -3.5, 0], [-6, 3.5, 0], [6, -3.5, 180], [6, 3.5, 180]] as const) stand('parkbench', x + dx, z + dz, turn);
  for (const [dx, dz] of [[-7, -10], [7, -10.5], [-7.2, 10], [7, 9.4], [0, 11.4]] as const) stand('tree', x + dx, z + dz, random() * 360, 0.85 + random() * 0.3);
  for (const [dx, dz, turn] of [[-3.6, 7.4, 90], [3.6, 7.4, 90], [-7.4, 0, 0], [7.4, 0, 0]] as const) stand('planter', x + dx, z + dz, turn);
  for (const [dx, dz] of [[-9.2, -13.2], [9.2, 13.2], [9.2, -13.2], [-9.2, 13.2]] as const) stand('streetlamp', x + dx, z + dz);
}

/** Houses on the other side of the last street, and meadows with trees behind them. */
function furnishEdge(): void {
  const HOUSES: readonly PropName[] = ['cottage', 'villa', 'bakery', 'cottage', 'kiosk', 'villa'];
  let n = 0;
  const row = (from: number, to: number, place: (at: number, out: number) => readonly [number, number], turn: number): void => {
    for (let at = from; at <= to; at += 12.5) {
      const [hx, hz] = place(at + about(1), 6.5 + about(1));
      stand(HOUSES[n++ % HOUSES.length] as PropName, hx, hz, turn, 1, LIFT);
      const [tx, tz] = place(at + 6.2, 5 + random() * 7);
      stand('tree', tx, tz, random() * 360, 0.85 + random() * 0.45);
      if (random() < 0.6) stand('hedge', ...place(at + 6.2, 2.6), turn);
    }
  };
  row(-EDGE.z + 6, EDGE.z - 6, (at, out) => [-EDGE.x - out, at], 0);
  row(-EDGE.x + 6, EDGE.x - 6, (at, out) => [at, -EDGE.z - out], -90);
  row(-EDGE.z + 6, EDGE.z - 6, (at, out) => [EDGE.x + out, at], 180);
  row(-EDGE.x + 6, EDGE.x - 6, (at, out) => [at, EDGE.z + out], 90);
  stand('watertower', -EDGE.x - 8, -EDGE.z - 8, 30, 1.25);
  stand('watertower', EDGE.x + 7, -EDGE.z - 9, 10, 1.1);
  for (let i = 0; i < 260; i++) {
    const a = random() * Math.PI * 2;
    const [tx, tz] = [Math.cos(a) * (EDGE.x + 16 + random() * 90), Math.sin(a) * (EDGE.z + 16 + random() * 90)];
    if (Math.abs(tx) > EDGE.x + 13 || Math.abs(tz) > EDGE.z + 13) stand('tree', tx, tz, random() * 360, 0.9 + random() * 0.8);
  }
}

/** What stands on the land beside a plot: the house, some bushes when a part has been bought, or nothing. */
export function besides({ car, house, side }: Lot): ReadonlyMap<PropName, readonly Place[]> {
  const land = landOf(car);
  if (!land) return gardens.get(car) ?? new Map<PropName, Place[]>();
  if (land > 1) return new Map<PropName, Place[]>();
  const z = house.z + side * 2.9;
  const at = (dx: number, turn = 0, size = 1): Place => spot(house.x + dx, LIFT, z, size, turn);
  return new Map<PropName, readonly Place[]>([['hedge', [at(-6.4, 90), at(1.2, 90), at(6.8, 90)]], ['planter', [at(-2.8, -90)]], ['sapling', [at(4.1, 40), at(-8.6, 200)]]]);
}

PLAN.forEach((lot, i) => furnishLot(lot, AROUND[i]?.[3] ?? 'cottage', AROUND[i]?.[4] ?? 1));
furnishSquare();
furnishEdge();
/** What never changes: lamps, the square, the edge of the town. */
export const FURNITURE: ReadonlyMap<PropName, readonly Place[]> = things;
