import { crazy } from './crazy';
import { ofPlayer } from './player';

// What the game remembers: on CrazyGames with the account of the player, everywhere else in the browser.
// Both may be blocked inside a frame; the game then forgets things when the page is closed.
type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const theirs = crazy?.data;
const shelves: readonly (() => Shelf)[] = [...(theirs ? [() => theirs] : []), () => localStorage];

/** The first shelf that lets us. */
function on<T>(work: (shelf: Shelf) => T): T | null {
  for (const shelf of shelves) {
    try {
      return work(shelf());
    } catch {
      // Blocked or full.
    }
  }
  return null;
}

export const recall = (key: string): string | null => on((shelf) => shelf.getItem(ofPlayer(key)));
export const keep = (key: string, what: string | object): void => void on((shelf) => shelf.setItem(ofPlayer(key), typeof what === 'string' ? what : JSON.stringify(what)));
export const forget = (key: string): void => void on((shelf) => shelf.removeItem(ofPlayer(key)));

/** What was saved, on top of `fresh` in case something new has been added since. */
export function recallAs<T extends object>(key: string, fresh: T): T {
  try {
    return { ...fresh, ...(JSON.parse(recall(key) ?? '{}') as Partial<T>) };
  } catch {
    return fresh;
  }
}
