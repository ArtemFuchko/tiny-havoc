import { coins, payCoins } from '../garage/profile';
import { SPECS } from '../vehicles/specs';
import { THINGS, ownThings, thingOf, type Thing, type ThingId } from './things';

// The eight plots of the town, one for every car: how far its garage has been built and what stands around it. Pure data, nothing here changes a race.
export interface Placed { id: ThingId; x: number; z: number; turn: number } // metres from the middle of the plot, quarter turns
interface Plot { stage: number; things: Placed[] }
interface Town { plots: Record<string, Plot>; stock: Record<string, number>; had: string[] } // stock: owned, but not standing anywhere

/** The garage is built in three steps. */
export const STAGES = [
  { id: 'walls', name: 'Walls', text: 'A floor, three walls and a fence.', price: 100 },
  { id: 'gate', name: 'Gate', text: 'Rolls up when you drive out.', price: 150 },
  { id: 'roof', name: 'Roof', text: 'Now everybody sees whose garage it is.', price: 250 },
] as const;
export type Stage = (typeof STAGES)[number];
export const MOST = 30; // things around one garage
const SAME = 4; // so many of one kind count for a nut

export const SIZE = { x: 18, z: 16 } as const; // metres
export const GARAGE = { x: -4.6, z: -3.9 } as const; // its middle, the gate looks along +x
export const PARKING = { x: 3.4, z: -3.9 } as const; // of the car, in front of the gate
/** Walls and the car keep their places free, also before they are there: left, right, back, front. */
const TAKEN: readonly (readonly [number, number, number, number])[] = [
  [-8.1, -7.2, -7.2, -0.8], [-8.1, -1.1, -7.2, -6.3], [-8.1, -1.1, -1.5, -0.7], [-1.9, -1.0, -7.2, -5.7], [-1.9, -1.0, -2.1, -0.7],
  [PARKING.x - 2.5, PARKING.x + 2.6, PARKING.z - 1.5, PARKING.z + 1.5],
];

const KEY = 'tiny-havoc-town';
const OLD = 'tiny-havoc-home'; // the garage before the town
const PAID: Record<string, number> = { junk: 60, roof: 90, floor: 120, walls: 160, lamps: 200, bench: 250, gate: 300, sofa: 360, stage: 420, shelf: 500, sign: 600, tank: 800 };

function load(): Town {
  const fresh: Town = { plots: {}, stock: {}, had: [] };
  try {
    const old = localStorage.getItem(OLD);
    if (old) { // stars that went into the old garage come back
      payCoins((JSON.parse(old) as { fixed?: string[] }).fixed?.reduce((sum, id) => sum + (PAID[id] ?? 0), 0) ?? 0);
      localStorage.removeItem(OLD);
    }
    return { ...fresh, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Town>) };
  } catch {
    return fresh;
  }
}
const town = load();
let edition = 0;
/** Changes with everything that changes on the plots. */
export const plotsEdition = (): number => edition;
function save(): void {
  edition++;
  try {
    localStorage.setItem(KEY, JSON.stringify(town));
  } catch {
    // Not saved, still there until the page is closed.
  }
}

const plotOf = (car: string): Plot => (town.plots[car] ??= { stage: 0, things: [] });
export const stageOf = (car: string): number => plotOf(car).stage;
export const nextStage = (car: string): Stage | undefined => STAGES[stageOf(car)];
export const thingsOf = (car: string): readonly Placed[] => plotOf(car).things.filter(({ id }) => thingOf(id));
export const stockOf = (id: string): number => town.stock[id] ?? 0;
/** Something waits to be put somewhere. */
export const waiting = (car: string): Thing[] => THINGS.filter((t) => stockOf(t.id) > 0 && (!t.car || t.car === car));

export function build(car: string): Stage | null {
  const stage = nextStage(car);
  if (!stage || coins() < stage.price) return null;
  payCoins(-stage.price);
  plotOf(car).stage++;
  save();
  return stage;
}

const had = (id: string): void => void (town.had.includes(id) || town.had.push(id));
/** A present: it waits in the stock until it finds its place. */
export function giveThing(id: ThingId): void {
  town.stock[id] = stockOf(id) + 1;
  had(id);
  save();
}
/** A present that finds its place at once, if there is one. */
export function receive(car: string, id: ThingId): boolean {
  giveThing(id);
  const near: Placed = { id, x: Math.round(Math.random() * 20 - 8) / 2, z: Math.round(4 + Math.random() * 8) / 2, turn: 0 };
  const place = thingsOf(car).length < MOST ? freePlace(car, near) : null;
  return !!place && putNew(car, place);
}
/** Whether every kind of thing that stars can buy has been owned at least once. */
export const hasEverything = (): boolean => THINGS.every(({ id, shelf }) => shelf === 'event' || town.had.includes(id)) && SPECS.every(({ name }) => stageOf(name) === STAGES.length);
export const haveBeen = (): number => THINGS.filter(({ id }) => town.had.includes(id)).length;

// ---------- places ----------
type Rect = readonly [left: number, right: number, back: number, front: number];
/** The ground under a thing after its quarter turns. */
export function rectOf({ id, x, z, turn }: Placed): Rect {
  const [l, r, b, f] = thingOf(id)?.box ?? [0, 0, 0, 0];
  const [x0, x1, z0, z1] = turn % 4 === 0 ? [l, r, b, f] : turn % 4 === 1 ? [b, f, -r, -l] : turn % 4 === 2 ? [-r, -l, -f, -b] : [-f, -b, l, r];
  return [x + x0, x + x1, z + z0, z + z1];
}
const meet = (a: Rect, b: Rect): boolean => a[0] < b[1] - 0.05 && a[1] > b[0] + 0.05 && a[2] < b[3] - 0.05 && a[3] > b[2] + 0.05;
export const inside = ([l, r, b, f]: Rect): boolean => l >= -SIZE.x / 2 && r <= SIZE.x / 2 && b >= -SIZE.z / 2 && f <= SIZE.z / 2;

/** Whether a thing can stand there. `index` is its own number when it already stands on the plot. */
export function fits(car: string, placed: Placed, index = -1): boolean {
  const rect = rectOf(placed);
  if (!inside(rect)) return false;
  if (thingOf(placed.id)?.flat) return !TAKEN.slice(0, 5).some((other) => meet(rect, other));
  return !TAKEN.some((other) => meet(rect, other)) && !plotOf(car).things.some((other, i) => i !== index && !thingOf(other.id)?.flat && meet(rect, rectOf(other)));
}

/** The nearest free place around a spot. */
export function freePlace(car: string, wanted: Placed, index = -1): Placed | null {
  for (let ring = 0; ring <= 24; ring++) {
    let best: Placed | null = null;
    for (let i = -ring; i <= ring; i++) for (const [dx, dz] of [[i, -ring], [i, ring], [-ring, i], [ring, i]] as const) {
      const place = { ...wanted, x: wanted.x + dx / 2, z: wanted.z + dz / 2 };
      if (fits(car, place, index) && (!best || Math.hypot(place.x - wanted.x, place.z - wanted.z) < Math.hypot(best.x - wanted.x, best.z - wanted.z))) best = place;
    }
    if (best) return best;
  }
  return null;
}

/** Puts a thing down: from the stock, or for stars. Returns whether that was possible. */
export function putNew(car: string, placed: Placed): boolean {
  const thing = thingOf(placed.id);
  const { things } = plotOf(car);
  if (!thing || things.length >= MOST || !fits(car, placed)) return false;
  if (stockOf(placed.id)) town.stock[placed.id] = stockOf(placed.id) - 1;
  else if (thing.shelf !== 'event' && coins() >= thing.price) payCoins(-thing.price);
  else return false;
  things.push(placed);
  had(placed.id);
  save();
  return true;
}
export function moveTo(car: string, index: number, placed: Placed): void {
  if (!fits(car, placed, index)) return;
  plotOf(car).things[index] = placed;
  save();
}
/** Back into the stock, it costs nothing to put it down again. */
export function putAway(car: string, index: number): void {
  const [gone] = plotOf(car).things.splice(index, 1);
  if (gone) giveThing(gone.id);
}

// ---------- nuts ----------
/** Five nuts, each with what it needs. */
export function nutsOf(car: string): readonly { done: boolean; text: string }[] {
  const seen: Record<string, number> = {};
  for (const { id } of thingsOf(car)) seen[id] = (seen[id] ?? 0) + 1;
  const count = Object.values(seen).reduce((sum, n) => sum + Math.min(n, SAME), 0);
  const own = ownThings(car);
  const mine = own.filter(({ id }) => seen[id]).length;
  return [
    { done: stageOf(car) === STAGES.length, text: 'Walls, gate and roof' },
    ...[8, 18, MOST].map((need) => ({ done: count >= need, text: `${count} of ${need} things` })),
    { done: mine === own.length, text: `${mine} of ${own.length} things that only ${car} has` },
  ];
}
export const nutCount = (car: string): number => nutsOf(car).filter(({ done }) => done).length;
