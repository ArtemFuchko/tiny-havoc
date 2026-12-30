import type { Text } from '../i18n';
import { SPECS } from '../vehicles/specs';
import { WORLDS, medalsOfCar, type World, type WorldId } from './worlds';

// What stands in the hall of triumph: a statue for every car in every world. It grows with the medals this car has won there.
export type Metal = 'wood' | 'bronze' | 'silver' | 'gold';
export interface Step { metal: Metal; name: Text; from: number }
export const STEPS: readonly Step[] = [
  { metal: 'wood', name: 'Wooden statue', from: 5 },
  { metal: 'bronze', name: 'Bronze statue', from: 20 },
  { metal: 'silver', name: 'Silver statue', from: 40 },
  { metal: 'gold', name: 'Golden statue', from: 60 }, // every medal there is
];

const stepAt = (medals: number): number => STEPS.filter(({ from }) => medals >= from).length;
/** How many steps the statue of a car has made: 0 is no statue yet, 4 is gold. */
export const stepOf = (car: string, world: World): number => stepAt(medalsOfCar(car, world));

/** How far it is to the next step, 0 to 1; with every medal there is the way is full. */
function wayAt(medals: number): number {
  const step = stepAt(medals);
  const next = STEPS[step];
  const start = STEPS[step - 1]?.from ?? 0;
  return next ? (medals - start) / (next.from - start) : 1;
}
/** What the lamps of a plinth show. While a statue waits under its cloth they are all lit. */
export const wayOn = (car: string, world: World): number => (seenStep(car, world) < stepOf(car, world) ? 1 : wayAt(medalsOfCar(car, world)));

type Seen = Partial<Record<WorldId, Record<string, number>>>;
const [KEY, LAMPS] = ['tiny-havoc-hall', 'tiny-havoc-lamps'];
function load(key: string): Seen {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as Seen;
  } catch {
    return {};
  }
}
function save(key: string, what: Seen): void {
  try {
    localStorage.setItem(key, JSON.stringify(what));
  } catch {
    // Not saved, it will be shown again next time.
  }
}
const seen = load(KEY); // the step at which the player has seen every statue
const counted = load(LAMPS); // how many medals the lamps have shown

export const seenStep = (car: string, world: World): number => Math.min(stepOf(car, world), seen[world.id]?.[car] ?? 0);
/** Cars whose statue waits under a cloth to be shown. */
export const unveilings = (world: World): string[] => SPECS.map(({ name }) => name).filter((car) => seenStep(car, world) < stepOf(car, world));
export const anyUnveiling = (): boolean => WORLDS.some((world) => unveilings(world).length > 0);

export function markSeen(car: string, world: World): void {
  (seen[world.id] ??= {})[car] = stepOf(car, world);
  save(KEY, seen);
}

/** What the lamps showed when the player was here last, and from now on the medals of today. New ones light up while he looks. */
export function lampsBefore(car: string, world: World): number {
  const [had, has] = [counted[world.id]?.[car] ?? 0, medalsOfCar(car, world)];
  if (had !== has) {
    (counted[world.id] ??= {})[car] = has;
    save(LAMPS, counted);
  }
  return stepAt(had) === stepAt(has) ? wayAt(had) : 0;
}
