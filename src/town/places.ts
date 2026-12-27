import { thingOf, type ThingId } from './things';
import type { Box, On } from './zones';

// The ground of a plot: its size, its fence, and where a thing fits. Pure data, all in metres from the middle of the plot as it was in the beginning; the gate of the garage looks along +x.
export interface Placed { id: ThingId; x: number; z: number; turn: number; on?: On } // quarter turns; without `on` it stands on the ground
/** What decides whether a thing fits: how far the garage and the land have come, and what stands there. */
export interface Ground { stage: number; land: number; things: readonly Placed[] }

export const SIZE = { x: 18, z: 16 } as const; // in the beginning, land that is bought later lies in front of it
export const GARAGE = { x: -4.6, z: -3.9 } as const; // its middle
export const PARKING = { x: 3.4, z: -3.9 } as const; // of the car, in front of the gate
const EXTRA = [0, 6, 10] as const; // metres that the land adds
export const extraOf = (land: number): number => EXTRA[land] ?? 0;
export const frontOf = (land: number): number => SIZE.z / 2 + extraOf(land);
/** Walls and the car keep their places free, also before they are there: left, right, back, front. */
const FENCE = 0.5; // metres inside the edge of the plot that belong to the fence and its posts
const WALLS: readonly Box[] = [[-8.1, -7.2, -7.2, -0.8], [-8.1, -1.1, -7.2, -6.3], [-8.1, -1.1, -1.5, -0.7], [-1.9, -1.0, -7.2, -5.7], [-1.9, -1.0, -2.1, -0.7]];
const CAR: Box = [PARKING.x - 2.5, PARKING.x + 2.6, PARKING.z - 1.5, PARKING.z + 1.5];
/** Close to the garage, under the edge of its roof: along the yard and over the gate. */
const BY_WALLS = [{ x: GARAGE.x, z: GARAGE.z + 3.06, turn: 3 }, { x: GARAGE.x + 3.5, z: GARAGE.z, turn: 0 }] as const;

// ---------- the fence ----------
const LINE = { x: SIZE.x / 2 - 0.05, z: SIZE.z / 2 - 0.05 } as const;
const PIECE = 2; // metres
/** The gap in the fence where the gate stands, and the place of an arch between it and the car. */
export const GATE = { x: LINE.x, z: PARKING.z } as const;
const ARCH = { x: 7.6, z: PARKING.z, turn: 0 } as const;
export interface Piece { x: number; z: number; turn: number }
/** All pieces of the fence. On the right the car needs a gap. */
export function piecesOf(land: number): Piece[] {
  const across = (z: number): Piece[] => Array.from({ length: SIZE.x / PIECE }, (_, i) => ({ x: 1 - LINE.x + i * PIECE, z, turn: 3 }));
  const along = (x: number): Piece[] => Array.from({ length: (SIZE.z + extraOf(land)) / PIECE }, (_, i) => ({ x, z: 1 - LINE.z + i * PIECE, turn: 0 }));
  return [...across(-LINE.z), ...across(frontOf(land) - 0.05), ...along(-LINE.x), ...along(LINE.x).filter((_, i) => i !== 1 && i !== 2)];
}

// ---------- does it fit ----------
/** The ground under a thing after its quarter turns. */
export function rectOf({ id, x, z, turn }: Placed): Box {
  const [l, r, b, f] = thingOf(id)?.foot ?? [0, 0, 0, 0];
  const [x0, x1, z0, z1] = turn % 4 === 0 ? [l, r, b, f] : turn % 4 === 1 ? [b, f, -r, -l] : turn % 4 === 2 ? [-r, -l, -f, -b] : [-f, -b, l, r];
  return [x + x0, x + x1, z + z0, z + z1];
}
const meet = (a: Box, b: Box): boolean => a[0] < b[1] - 0.05 && a[1] > b[0] + 0.05 && a[2] < b[3] - 0.05 && a[3] > b[2] + 0.05;
const solid = (placed: Placed): boolean => placed.on !== 'wall' && !thingOf(placed.id)?.flat;
const near = (a: { x: number; z: number }, b: { x: number; z: number }): boolean => Math.hypot(a.x - b.x, a.z - b.z) < 0.3;

/** Whether a thing can stand there. `index` is its own number when it already stands on the plot. */
export function fits(ground: Ground, placed: Placed, index = -1): boolean {
  const thing = thingOf(placed.id);
  if (!thing) return false;
  const { rule, flat } = thing;
  const others = ground.things.filter((_, i) => i !== index);
  const rect = rectOf(placed);
  const free = (): boolean => !others.some((other) => solid(other) && meet(rect, rectOf(other)));
  if (placed.on === 'wall') return !!rule.wall && ground.stage > 0 && !others.some((other) => other.on === 'wall' && near(other, placed));
  if (placed.on === 'drive') return !!rule.drive && !others.some(({ on }) => on === 'drive') && free();
  if (placed.on === 'edge') return !!rule.post && free();
  if (rect[0] < FENCE - SIZE.x / 2 || rect[1] > SIZE.x / 2 - FENCE || rect[2] < FENCE - SIZE.z / 2 || rect[3] > frontOf(ground.land) - FENCE) return false;
  return !WALLS.some((wall) => meet(rect, wall)) && (!!flat || (!meet(rect, CAR) && free()));
}

// ---------- the nearest place ----------
const [LINE_PULL, DRIVE_PULL, WALL_PULL] = [1.1, 1.7, 1.3]; // metres from which these places draw a thing
const half = (at: number): number => Math.round(at * 2) / 2;

function onGround(ground: Ground, wanted: Placed, index: number): Placed | null {
  const from = { ...wanted, on: undefined, x: half(wanted.x), z: half(wanted.z) };
  for (let ring = 0; ring <= 40; ring++) {
    let best: Placed | null = null;
    let least = Infinity;
    for (let i = -ring; i <= ring; i++) for (const [dx, dz] of [[i, -ring], [i, ring], [-ring, i], [ring, i]] as const) {
      const place = { ...from, x: from.x + dx / 2, z: from.z + dz / 2 };
      const far = Math.hypot(place.x - wanted.x, place.z - wanted.z);
      if (far < least && fits(ground, place, index)) [best, least] = [place, far];
    }
    if (best) return best;
  }
  return null;
}
/** Every half metre of the line of the fence, except its corners and the gap for the car. */
function lineSpots(land: number): { x: number; z: number; turn: number }[] {
  const spots = piecesOf(land).flatMap(({ x, z, turn }) => [-1, -0.5, 0, 0.5].map((step) => (turn ? { x: x + step, z, turn } : { x, z: z + step, turn })));
  return spots.filter(({ x, z }) => Math.abs(x) < LINE.x - 0.3 || (z > 0.3 - LINE.z && z < frontOf(land) - 0.35));
}

/** The place nearest to a spot where a thing may stand; lamps and arches are drawn to their lines. Nothing when there is no room at all. */
export function nearest(ground: Ground, wanted: Placed, index = -1): Placed | null {
  const rule = thingOf(wanted.id)?.rule;
  if (!rule) return null;
  let best: Placed | null = null;
  let least = Infinity;
  const offer = (place: { x: number; z: number; turn: number }, on: On, pull = 0): void => {
    const far = Math.hypot(place.x - wanted.x, place.z - wanted.z) - pull;
    const placed: Placed = { id: wanted.id, x: place.x, z: place.z, turn: (place.turn + (wanted.turn % 2) * 2) % 4, on };
    if (far < least && fits(ground, placed, index)) [best, least] = [placed, far];
  };
  if (rule.post) for (const spot of lineSpots(ground.land)) offer(spot, 'edge', LINE_PULL);
  if (rule.drive) offer(ARCH, 'drive', DRIVE_PULL);
  if (rule.wall) for (const spot of BY_WALLS) offer(spot, 'wall', WALL_PULL);
  const down = onGround(ground, wanted, index);
  if (down && Math.hypot(down.x - wanted.x, down.z - wanted.z) < least) best = down;
  return best;
}
/** A good place for something new: an arch goes over the way of the car, everything else gets the widest gap in the yard. */
export function suggest(ground: Ground, id: ThingId): Placed | null {
  const rule = thingOf(id)?.rule;
  const arch: Placed = { id, ...ARCH, on: 'drive' };
  if (rule?.drive && fits(ground, arch)) return arch;
  let best: Placed | null = null;
  let most = -Infinity;
  for (let x = -7; x <= 7; x++) for (let z = 1; z < frontOf(ground.land) - 1; z++) {
    const placed: Placed = { id, x, z, turn: 0 };
    const gap = Math.min(4.5, ...ground.things.filter(solid).map((other) => Math.hypot(other.x - x, other.z - z))) - Math.hypot(x - 1, z - 3) * 0.12; // not far from the car
    if (gap > most && fits(ground, placed)) [best, most] = [placed, gap];
  }
  return best ?? nearest(ground, { id, x: 1, z: 3.5, turn: 0 });
}

/** How often a thing has been turned by hand, without what its line has added. */
export function turnsOf({ x, turn, on }: Placed): number {
  if (!on) return turn;
  const line = on === 'wall' ? (x > GARAGE.x + 1 ? 0 : 3) : on === 'drive' || Math.abs(x) > LINE.x - 0.01 ? 0 : 3;
  return ((turn - line + 4) % 4) / 2;
}

/** What stands on the floor of the garage stands a little higher than the lawn. */
export const liftOf = ({ x, z }: Placed, stage: number): number => (stage && Math.abs(x - GARAGE.x - 0.1) < 3.7 && Math.abs(z - GARAGE.z) < 3.2 ? 0.11 : 0);

/** What stands in a wrong place on an old plot goes to the nearest right one. Returns what found no place. */
export function tidy(ground: Ground): { things: Placed[]; left: ThingId[] } {
  const kept = ground.things.filter((placed, i) => fits({ ...ground, things: ground.things.slice(0, i) }, placed));
  const things = [...kept];
  const left: ThingId[] = [];
  for (const placed of ground.things.filter((p) => !kept.includes(p))) {
    const place = nearest({ ...ground, things }, placed);
    if (place) things.push(place);
    else left.push(placed.id);
  }
  return { things, left };
}
/** Things in the front line of the fence move on with it when more land has been bought. */
export const stepForward = (things: readonly Placed[], land: number): Placed[] =>
  things.map((placed) => (placed.on === 'edge' && placed.z > frontOf(land) - 0.3 ? { ...placed, z: placed.z + frontOf(land + 1) - frontOf(land) } : placed));
