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

/** How many steps the statue of a car has made: 0 is no statue yet, 4 is gold. */
export const stepOf = (car: string, world: World): number => STEPS.filter(({ from }) => medalsOfCar(car, world) >= from).length;

/** How far the next step is, 0 to 1, and how many medals that takes and how many are there. */
export function wayOn(car: string, world: World): { share: number; have: number; need: number } | null {
  const step = stepOf(car, world);
  const next = STEPS[step];
  if (!next) return null;
  const start = STEPS[step - 1]?.from ?? 0;
  const [have, need] = [medalsOfCar(car, world) - start, next.from - start];
  return { share: have / need, have, need };
}

type Seen = Partial<Record<WorldId, Record<string, number>>>;
const KEY = 'tiny-havoc-hall';
function load(): Seen {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Seen;
  } catch {
    return {};
  }
}
const seen = load(); // the step at which the player has seen every statue

export const seenStep = (car: string, world: World): number => Math.min(stepOf(car, world), seen[world.id]?.[car] ?? 0);
/** Cars whose statue waits under a cloth to be shown. */
export const unveilings = (world: World): string[] => SPECS.map(({ name }) => name).filter((car) => seenStep(car, world) < stepOf(car, world));
export const anyUnveiling = (): boolean => WORLDS.some((world) => unveilings(world).length > 0);

export function markSeen(car: string, world: World): void {
  (seen[world.id] ??= {})[car] = stepOf(car, world);
  try {
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {
    // Not saved, it will be shown again next time.
  }
}
