import type { ModeId } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { worldOf, type WorldId } from '../career/worlds';
import { SPECS } from '../vehicles/specs';

// What the player knows about the golden penguins: where footprints were seen, what has been tried there, who has been caught.
interface World { caught: string[]; prints: Record<string, string>; tried: Record<string, ModeId[]>; hidden: string[]; parade: boolean }
type Book = Partial<Record<WorldId, World>>;
const KEY = 'tiny-havoc-golden';
const blank = (): World => ({ caught: [], prints: {}, tried: {}, hidden: [], parade: false });

function load(): Book {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Book;
  } catch {
    return {};
  }
}
const book = load();
for (const id of Object.keys(book) as WorldId[]) book[id] = { ...blank(), ...book[id] };
const pages = (id: WorldId): World => (book[id] = { ...blank(), ...book[id] });
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {
    // Not saved, still there until the page is closed.
  }
}

export const isCaught = (car: string, id: WorldId = 'winter'): boolean => !!book[id]?.caught.includes(car);
export const caughtIn = (id: WorldId): readonly string[] => book[id]?.caught ?? [];
export const anyCaught = (id: WorldId): boolean => caughtIn(id).length > 0;
export const allCaught = (id: WorldId): boolean => caughtIn(id).length === SPECS.length;

export function noteCaught(car: string, id: WorldId): void {
  const world = pages(id);
  if (!world.caught.includes(car)) world.caught.push(car);
  save();
}

/** The car has been on its right track in this mode: prints were there, or somebody golden. */
export function noteTried(car: string, track: TrackPlan, mode: ModeId): void {
  const id = worldOf(track)?.id;
  if (!id) return;
  const world = pages(id);
  world.prints[car] = track.name;
  const tried = (world.tried[car] ??= []);
  if (!tried.includes(mode)) tried.push(mode);
  save();
}
/** Has this car seen prints on this track, and in which modes has it been there since? Nothing once it has its penguin. */
export function printsOn(car: string, track: TrackPlan): readonly ModeId[] | null {
  const id = worldOf(track)?.id;
  if (!id || isCaught(car, id) || book[id]?.prints[car] !== track.name) return null;
  return book[id]?.tried[car] ?? [];
}

/** It rides on the roof on all tracks of its world, unless the player does not want it. */
export const rides = (car: string, id: WorldId): boolean => isCaught(car, id) && !book[id]?.hidden.includes(car);
export function letRide(car: string, id: WorldId, on: boolean): void {
  const world = pages(id);
  world.hidden = on ? world.hidden.filter((one) => one !== car) : [...world.hidden, car];
  save();
}

/** All of a world together are celebrated once by themselves, later whenever somebody beats the golden drum. */
export const paradeWaits = (id: WorldId): boolean => allCaught(id) && !book[id]?.parade;
export function noteParade(id: WorldId): void {
  pages(id).parade = true;
  save();
}
