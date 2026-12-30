import { WORLDS, everythingOpen, medalsOfCar, worldOpen, type World } from '../career/worlds';
import { coins, payCoins } from '../garage/profile';
import { t, type Text } from '../i18n';
import { note } from '../platform/stats';
import { SPECS } from '../vehicles/specs';
import { book, save, type Plot } from './book';
import { soilOf } from './drawings';
import { MOST_LAND, fits, gainOf, stepForward, suggest, tidy, type Ground, type Placed } from './places';
import { THINGS, ownThings, thingOf, thingsHere, type Thing, type ThingId } from './things';
import type { TownId } from './plans';
import { inTown, townNow } from './which';

// The eight plots of a town, one for every car: how far its garage and its land have come and what stands there. Pure data, nothing here changes a race.
/** What is built for stars, one after another: the garage in three steps, then more land. */
export interface Step { id: 'walls' | 'gate' | 'roof' | `land${number}` | 'fence1' | 'fence2'; name: Text; text: Text; price: number; metres?: number }
export const STAGES: readonly Step[] = [
  { id: 'walls', name: 'Walls', text: 'A floor, three walls and a simple fence around everything.', price: 100 },
  { id: 'gate', name: 'Gate', text: 'Rolls up when you drive out.', price: 150 },
  { id: 'roof', name: 'Roof', text: 'Now everybody sees whose garage it is.', price: 250 },
];
const LAND_PRICES = [400, 500, 700, 900, 1100, 1300, 1500] as const;
export const LANDS: readonly Step[] = Array.from({ length: MOST_LAND }, (_, i) => {
  const { metres, wider } = gainOf(i);
  return { id: `land${i + 1}`, name: i + 1 < MOST_LAND ? 'More land' : 'All the land', text: wider ? 'Your yard gets {n} metres wider.' : 'Your yard gets {n} metres deeper.', price: LAND_PRICES[i] ?? 1500, metres };
});
/** The fence that comes with the walls gets better in two steps. */
export const FENCES: readonly Step[] = [
  { id: 'fence1', name: 'Own fence', text: 'A fence that no other car has.', price: 150 },
  { id: 'fence2', name: 'Great fence', text: 'Something on every post, and a gate over the way.', price: 350 },
];
export const MOST = 150; // things around one garage
const PLENTY = 30; // things for the fourth nut
const SAME = 4; // so many of one kind count for a nut

/** Pieces of fence were things once and cost stars. */
const OLD_FENCES: Record<string, number> = { whitefence: 20, woodfence: 20, t_fence: 60, t_gate: 180, xfence: 45, plankfence: 45 };

/** Counts up when `places` gets other rules: things that stand wrong then go to the nearest right place, once. */
const RULES = 2;

function plotOf(car: string): Plot {
  const town = book();
  const plot: Plot = (town.plots[car] ??= { stage: 0, things: [], levels: true, rules: RULES });
  if (plot.rules === RULES) return plot;
  if (!plot.levels) { // it comes from the time before that
    let owed = (town.owed ?? 0) + plot.things.reduce((sum, { id }) => sum + (OLD_FENCES[id] ?? 0), 0);
    for (const [id, price] of Object.entries(OLD_FENCES)) {
      owed += price * stockOf(id);
      delete book().stock[id];
    }
    town.owed = owed;
    for (const placed of plot.things) if (placed.on === 'drive') placed.on = undefined;
  }
  const { things, left } = tidy({ stage: plot.stage, land: plot.land ?? 0, things: plot.things.filter(({ id }) => thingOf(id)) });
  for (const id of left) book().stock[id] = stockOf(id) + 1;
  return Object.assign(plot, { things, levels: true, rules: RULES });
}
/** Pays the stars for the old pieces of fence, once, and tells how many. */
export function fenceStars(): number {
  const stars = book().owed ?? 0;
  if (stars) {
    payCoins(stars);
    book().owed = 0;
    save();
  }
  return stars;
}
/** In the winter town a plot belongs to a car with its first medal there. */
export const plotOpen = (car: string): boolean => townNow() === 'yard' || everythingOpen() || stageOf(car) > 0 || medalsOfCar(car, WORLDS.find(({ id }) => id === townNow()) as World) > 0;
/** Whether the player can go there: the winter is open from the beginning, the yard with its world or for whoever has built in it before. */
export const townOpen = (id: TownId): boolean => id === 'winter' || Object.keys(book(id).plots).length > 0 || worldOpen(WORLDS.find((world) => world.id === id) as World);
export const stageOf = (car: string): number => plotOf(car).stage;
export const landOf = (car: string): number => plotOf(car).land ?? 0;
export const groundOf = (car: string): Ground => ({ stage: stageOf(car), land: landOf(car), things: plotOf(car).things, cells: soilOf(car) });
export const fenceLevel = (car: string): number => plotOf(car).fence ?? 0;
export const nextStep = (car: string): Step | undefined => STAGES[stageOf(car)] ?? LANDS[landOf(car)];
export const nextFence = (car: string): Step | undefined => (stageOf(car) ? FENCES[fenceLevel(car)] : undefined);
export const thingsOf = (car: string): readonly Placed[] => plotOf(car).things;
export const stockOf = (id: string): number => book().stock[id] ?? 0;
/** Something waits to be put somewhere. */
export const waiting = (car: string): Thing[] => THINGS.filter((t) => stockOf(t.id) > 0 && (!t.car || t.car === car));

export function build(car: string, step = nextStep(car)): Step | null {
  if (!plotOpen(car) || !step || (step !== nextStep(car) && step !== nextFence(car)) || coins() < step.price) return null;
  payCoins(-step.price);
  const plot = plotOf(car);
  if (FENCES.includes(step)) plot.fence = fenceLevel(car) + 1;
  else if (STAGES.includes(step)) plot.stage++;
  else Object.assign(plot, { things: stepForward(plot.things, landOf(car)), land: landOf(car) + 1 });
  save();
  note('buy', { what: 'garage', id: step.id, price: step.price });
  return step;
}

const had = (id: string): void => void (book().had.includes(id) || book().had.push(id));
/** A present: it waits in the stock until it finds its place. */
function giveThing(id: ThingId): void {
  book().stock[id] = stockOf(id) + 1;
  had(id);
  save();
}
/** A present that finds its place at once, if there is one in that town. */
export const receive = (car: string, id: ThingId, town: TownId): boolean => inTown(town, () => {
  giveThing(id);
  const place = plotOpen(car) && thingsOf(car).length < MOST ? suggest(groundOf(car), id) : null;
  return !!place && putNew(car, place);
});
/** Whether every kind of thing that stars can buy has been owned at least once. */
export const hasEverything = (): boolean => thingsHere().every(({ id, shelf }) => shelf === 'event' || book().had.includes(id)) && SPECS.every(({ name }) => stageOf(name) === STAGES.length);

/** Puts a thing down: from the stock, or for stars. Returns whether that was possible. */
export function putNew(car: string, placed: Placed): boolean {
  const thing = thingOf(placed.id);
  const { things } = plotOf(car);
  if (!thing || things.length >= MOST || !fits(groundOf(car), placed)) return false;
  if (stockOf(placed.id)) book().stock[placed.id] = stockOf(placed.id) - 1;
  else if (thing.shelf !== 'event' && coins() >= thing.price) {
    payCoins(-thing.price);
    note('buy', { what: 'thing', id: thing.id, price: thing.price });
  } else return false;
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
export const HITS = 50; // that a car has to land before its weapon for the roof is sold
export const TOP_PRICE = 600;
export const hitsOf = (car: string): number => Math.min(HITS, plotOf(car).hits ?? 0);
export const topOpen = (car: string): boolean => hitsOf(car) >= HITS;
export const hasTop = (car: string): boolean => !!plotOf(car).top;
/** Counts the hits of a race and tells whether the weapon can be bought since just now. */
export function countHits(car: string, hits: number): boolean {
  const before = topOpen(car);
  plotOf(car).hits = (plotOf(car).hits ?? 0) + hits;
  save();
  return !before && topOpen(car);
}
export function buyTop(car: string): boolean {
  if (hasTop(car) || !topOpen(car) || coins() < TOP_PRICE) return false;
  payCoins(-TOP_PRICE);
  plotOf(car).top = true;
  save();
  note('buy', { what: 'roof', id: car, price: TOP_PRICE });
  return true;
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
    { done: stageOf(car) === STAGES.length, text: t('Walls, gate and roof') },
    ...[8, 18, PLENTY].map((need) => ({ done: count >= need, text: t('{n} of {all} things', { n: count, all: need }) })),
    { done: mine === own.length && fenceLevel(car) === FENCES.length, text: mine < own.length ? t('{n} of {all} things that only {car} has', { n: mine, all: own.length, car }) : t('Its great fence with a gate') },
  ];
}
