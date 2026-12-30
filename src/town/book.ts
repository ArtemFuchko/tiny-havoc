import { payCoins } from '../garage/profile';
import type { Placed } from './places';
import type { TownId } from './plans';
import { onMove, townNow } from './which';

// What the player has in every town: saved plots, things that wait, brushes. Nothing goes from one town to another. Pure data.
/** hits: of all races of this car; top: its weapon has been bought; bare: its weapon has been taken off the roof; levels: known since fences have levels; rules: of the places, when its things were last put right; soil, rows: what has been drawn on its ground, see `soil`. */
export interface Plot { stage: number; things: Placed[]; land?: number; fence?: number; hits?: number; top?: boolean; bare?: boolean; levels?: boolean; rules?: number; soil?: string; rows?: number[] }
/** stock: owned, but not standing anywhere; had: every kind of thing that has ever been owned; owed: stars that come back for old pieces of fence; shops: those that are open, with the day their stars were taken. */
export interface Book { plots: Record<string, Plot>; stock: Record<string, number>; had: string[]; owed?: number; brushes?: string[]; shops?: Record<string, string> }

const KEYS: Record<TownId, string> = { yard: 'tiny-havoc-town', winter: 'tiny-havoc-town-winter', jungle: 'tiny-havoc-town-jungle' };
const OLD = 'tiny-havoc-home'; // the garage before the town
const PAID: Record<string, number> = { junk: 60, roof: 90, floor: 120, walls: 160, lamps: 200, bench: 250, gate: 300, sofa: 360, stage: 420, shelf: 500, sign: 600, tank: 800 };

function load(id: TownId): Book {
  const fresh: Book = { plots: {}, stock: {}, had: [] };
  try {
    const old = id === 'yard' && localStorage.getItem(OLD);
    if (old) { // stars that went into the old garage come back
      payCoins((JSON.parse(old) as { fixed?: string[] }).fixed?.reduce((sum, part) => sum + (PAID[part] ?? 0), 0) ?? 0);
      localStorage.removeItem(OLD);
    }
    return { ...fresh, ...(JSON.parse(localStorage.getItem(KEYS[id]) ?? '{}') as Partial<Book>) };
  } catch {
    return fresh;
  }
}
const books: Record<TownId, Book> = { yard: load('yard'), winter: load('winter'), jungle: load('jungle') };
export const book = (id: TownId = townNow()): Book => books[id];

let edition = 0;
/** Changes with everything that changes on the plots, and when the player comes into another town. */
export const plotsEdition = (): number => edition;
onMove(() => void edition++);
export function save(): void {
  edition++;
  try {
    localStorage.setItem(KEYS[townNow()], JSON.stringify(book()));
  } catch {
    // Not saved, still there until the page is closed.
  }
}
