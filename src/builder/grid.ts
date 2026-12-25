import { CELL, thingById, type Thing } from './catalog';

// The desk as a sheet of cells. Every cell knows how high its top is, what blocks it and which track owns it. No drawing here.
export const DESK = { left: -1130, right: 326, back: -245, front: 651 } as const;
export const COLUMNS = (DESK.right - DESK.left) / CELL;
export const ROWS = (DESK.front - DESK.back) / CELL;
/** The first track of this world and everything around it: always there, never changed. */
export const FIRST_ZONE = { left: -338, right: 326, back: -245, front: 211 } as const;
export const TALLEST = 27; // metres a pile may reach

/** `x` and `z` are the cell in the left back corner, `turn` counts quarter turns. */
export interface Placed { id: string; x: number; z: number; turn: number }
/** `index` is its number in the list of the player's things. */
export interface Standing extends Placed { thing: Thing; y: number; index: number }
/** A place on the desk that belongs to somebody: 0 nobody, 1 the first zone, 2 and more finished tracks. */
export interface Grid { height: Float32Array; hurdle: Float32Array; wall: Uint8Array; owner: Uint8Array; standing: Standing[] }

export const cellAt = (x: number, z: number): number => {
  const [cx, cz] = [Math.floor((x - DESK.left) / CELL), Math.floor((z - DESK.back) / CELL)];
  return cx < 0 || cz < 0 || cx >= COLUMNS || cz >= ROWS ? -1 : cz * COLUMNS + cx;
};
export const spanOf = (thing: Thing, turn: number): [wide: number, deep: number] => (turn % 2 ? [thing.deep, thing.wide] : [thing.wide, thing.deep]);
/** Middle of a thing in metres. */
export const middleOf = (thing: Thing, { x, z, turn }: Placed): [x: number, z: number] => {
  const [wide, deep] = spanOf(thing, turn);
  return [DESK.left + (x + wide / 2) * CELL, DESK.back + (z + deep / 2) * CELL];
};

function eachCell({ x, z, turn }: Placed, thing: Thing, visit: (cell: number) => void): boolean {
  const [wide, deep] = spanOf(thing, turn);
  if (x < 0 || z < 0 || x + wide > COLUMNS || z + deep > ROWS) return false;
  for (let k = z; k < z + deep; k++) for (let i = x; i < x + wide; i++) visit(k * COLUMNS + i);
  return true;
}

/** Height on which a thing would stand, or null when it does not fit there: off the desk, on somebody's track or not on level ground. */
export function standsOn(grid: Grid, placed: Placed): number | null {
  const thing = thingById(placed.id);
  if (!thing) return null;
  let [low, high, free] = [Infinity, 0, true];
  const inside = eachCell(placed, thing, (c) => {
    const y = grid.height[c] as number;
    low = Math.min(low, y);
    high = Math.max(high, y);
    if (grid.owner[c] || grid.wall[c] || grid.hurdle[c]) free = false;
  });
  if (!inside || !free || high - low > 0.05) return null;
  return thing.kind !== 'wall' && low + thing.tall > TALLEST ? null : low;
}

function stand(grid: Grid, placed: Placed, index: number): void {
  const thing = thingById(placed.id);
  const y = standsOn(grid, placed);
  if (!thing || y === null) return;
  eachCell(placed, thing, (c) => {
    if (thing.kind === 'wall') grid.wall[c] = 1;
    else if (thing.kind === 'jump') grid.hurdle[c] = thing.tall;
    else grid.height[c] = y + thing.tall;
  });
  grid.standing.push({ ...placed, thing, y, index });
}

/** Lines of finished tracks: points in metres. */
export type Line = readonly (readonly [x: number, z: number])[];
const OWN = 25; // metres to both sides of a road that belong to its track

/** `without` is a thing that is in the player's hand just now. */
export function layGrid(things: readonly Placed[], tracks: readonly Line[], without = -1): Grid {
  const size = COLUMNS * ROWS;
  const grid: Grid = { height: new Float32Array(size), hurdle: new Float32Array(size), wall: new Uint8Array(size), owner: new Uint8Array(size), standing: [] };
  things.forEach((placed, i) => i !== without && stand(grid, placed, i));
  for (let c = 0; c < size; c++) {
    const [x, z] = [DESK.left + ((c % COLUMNS) + 0.5) * CELL, DESK.back + (Math.floor(c / COLUMNS) + 0.5) * CELL];
    if (x > FIRST_ZONE.left && z < FIRST_ZONE.front) grid.owner[c] = 1;
  }
  tracks.forEach((line, i) => line.forEach(([x, z]) => {
    for (let dz = -OWN; dz <= OWN; dz += CELL / 2) for (let dx = -OWN; dx <= OWN; dx += CELL / 2) {
      const c = Math.hypot(dx, dz) <= OWN ? cellAt(x + dx, z + dz) : -1;
      if (c >= 0) grid.owner[c] = i + 2;
    }
  }));
  return grid;
}

/** Who owns the ground under a thing: 0 when it may be moved. */
export function ownerOf(grid: Grid, placed: Placed): number {
  const thing = thingById(placed.id);
  let owner = 0;
  if (thing) eachCell(placed, thing, (c) => void (owner ||= grid.owner[c] as number));
  return owner;
}

/** Does something stand on this one? It has to go first. */
export function carries(grid: Grid, below: Standing): boolean {
  const cells = new Set<number>();
  eachCell(below, below.thing, (c) => cells.add(c));
  return grid.standing.some((other) => {
    let over = false;
    if (other.index > below.index) eachCell(other, other.thing, (c) => void (over ||= cells.has(c)));
    return over;
  });
}

/** The thing on top at this place. */
export function thingAt(grid: Grid, x: number, z: number): Standing | undefined {
  const cell = cellAt(x, z);
  return [...grid.standing].reverse().find((s) => {
    let here = false;
    eachCell(s, s.thing, (c) => void (here ||= c === cell));
    return here;
  });
}

/** Nearest free place for a thing that is being dragged, up to `reach` cells away. */
export function settle(grid: Grid, placed: Placed, reach = 2): Placed | null {
  let best: Placed | null = null;
  let nearest = Infinity;
  for (let dz = -reach; dz <= reach; dz++) for (let dx = -reach; dx <= reach; dx++) {
    const far = dx * dx + dz * dz;
    const there = { ...placed, x: placed.x + dx, z: placed.z + dz };
    if (far < nearest && standsOn(grid, there) !== null) [best, nearest] = [there, far];
  }
  return best;
}
