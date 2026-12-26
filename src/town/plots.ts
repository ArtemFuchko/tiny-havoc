import { coins, payCoins } from '../garage/profile';
import { SPECS } from '../vehicles/specs';
import { fits, stepForward, suggest, tidy, type Ground, type Placed } from './places';
import { THINGS, ownThings, thingOf, type Thing, type ThingId } from './things';

// The eight plots of the town, one for every car: how far its garage and its land have come and what stands there. Pure data, nothing here changes a race.
interface Plot { stage: number; things: Placed[]; land?: number; hits?: number; bare?: boolean; tidy?: number } // hits: of all races of this car; bare: its weapon has been taken off the roof; tidy: how many things had to move when the fence line came
interface Town { plots: Record<string, Plot>; stock: Record<string, number>; had: string[] } // stock: owned, but not standing anywhere

/** What is built for stars, one after another: the garage in three steps, then more land. */
export interface Step { id: 'walls' | 'gate' | 'roof' | 'land1' | 'land2'; name: string; text: string; price: number }
export const STAGES: readonly Step[] = [
  { id: 'walls', name: 'Walls', text: 'A floor, three walls and a fence.', price: 100 },
  { id: 'gate', name: 'Gate', text: 'Rolls up when you drive out.', price: 150 },
  { id: 'roof', name: 'Roof', text: 'Now everybody sees whose garage it is.', price: 250 },
];
export const LANDS: readonly Step[] = [
  { id: 'land1', name: 'More land', text: 'The house next door moves away. Your yard gets six metres deeper.', price: 400 },
  { id: 'land2', name: 'All the land', text: 'The last four metres of this block.', price: 800 },
];
export const MOST = 30; // things around one garage
const SAME = 4; // so many of one kind count for a nut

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

function plotOf(car: string): Plot {
  const plot = (town.plots[car] ??= { stage: 0, things: [] });
  if (plot.tidy === undefined) { // it comes from the time when everything could stand everywhere
    const { things, left, moved } = tidy({ stage: plot.stage, land: 0, things: plot.things.filter(({ id }) => thingOf(id)) });
    for (const id of left) town.stock[id] = stockOf(id) + 1;
    Object.assign(plot, { things, tidy: moved + left.length });
  }
  return plot;
}
export const stageOf = (car: string): number => plotOf(car).stage;
export const landOf = (car: string): number => plotOf(car).land ?? 0;
export const groundOf = (car: string): Ground => ({ stage: stageOf(car), land: landOf(car), things: plotOf(car).things });
export const nextStep = (car: string): Step | undefined => STAGES[stageOf(car)] ?? LANDS[landOf(car)];
export const thingsOf = (car: string): readonly Placed[] => plotOf(car).things;
/** So many things have gone to a better place by themselves; it is told once. */
export function movedOn(car: string): number {
  const moved = plotOf(car).tidy ?? 0;
  if (moved) {
    plotOf(car).tidy = 0;
    save();
  }
  return moved;
}
export const stockOf = (id: string): number => town.stock[id] ?? 0;
/** Something waits to be put somewhere. */
export const waiting = (car: string): Thing[] => THINGS.filter((t) => stockOf(t.id) > 0 && (!t.car || t.car === car));

export function build(car: string): Step | null {
  const step = nextStep(car);
  if (!step || coins() < step.price) return null;
  payCoins(-step.price);
  const plot = plotOf(car);
  if (STAGES.includes(step)) plot.stage++;
  else Object.assign(plot, { things: stepForward(plot.things, landOf(car)), land: landOf(car) + 1 });
  save();
  return step;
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
  const place = thingsOf(car).length < MOST ? suggest(groundOf(car), id) : null;
  return !!place && putNew(car, place);
}
/** Whether every kind of thing that stars can buy has been owned at least once. */
export const hasEverything = (): boolean => THINGS.every(({ id, shelf }) => shelf === 'event' || town.had.includes(id)) && SPECS.every(({ name }) => stageOf(name) === STAGES.length);
export const haveBeen = (): number => THINGS.filter(({ id }) => town.had.includes(id)).length;

/** Puts a thing down: from the stock, or for stars. Returns whether that was possible. */
export function putNew(car: string, placed: Placed): boolean {
  const thing = thingOf(placed.id);
  const { things } = plotOf(car);
  if (!thing || things.length >= MOST || !fits(groundOf(car), placed)) return false;
  if (stockOf(placed.id)) town.stock[placed.id] = stockOf(placed.id) - 1;
  else if (thing.shelf !== 'event' && coins() >= thing.price) payCoins(-thing.price);
  else return false;
  things.push(placed);
  had(placed.id);
  save();
  return true;
}
export function moveTo(car: string, index: number, placed: Placed): void {
  if (!fits(groundOf(car), placed, index)) return;
  plotOf(car).things[index] = placed;
  save();
}
/** Back into the stock, it costs nothing to put it down again. */
export function putAway(car: string, index: number): void {
  const [gone] = plotOf(car).things.splice(index, 1);
  if (gone) giveThing(gone.id);
}

// ---------- the weapon on the roof ----------
export const HITS = 50; // that a car has to land before its weapon gets a place on the roof
export const hitsOf = (car: string): number => Math.min(HITS, plotOf(car).hits ?? 0);
export const hasTop = (car: string): boolean => hitsOf(car) >= HITS;
/** Counts the hits of a race and tells whether they have brought the weapon just now. */
export function countHits(car: string, hits: number): boolean {
  const before = hasTop(car);
  plotOf(car).hits = (plotOf(car).hits ?? 0) + hits;
  save();
  return !before && hasTop(car);
}
/** It stands on the finished roof, unless the player has taken it down. */
export const topStands = (car: string): boolean => hasTop(car) && stageOf(car) === STAGES.length && !plotOf(car).bare;
export function switchTop(car: string): void {
  plotOf(car).bare = !plotOf(car).bare;
  save();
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
