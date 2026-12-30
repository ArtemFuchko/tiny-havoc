import type { TownId } from './plans';

// Which of the towns the player is in. Every world has its own, with plots and things of its own.
export const TOWNS: readonly TownId[] = ['winter', 'yard', 'jungle'];
const KEY = 'tiny-havoc-place';

function first(): TownId {
  try {
    const saved = TOWNS.find((id) => id === localStorage.getItem(KEY));
    if (saved) return saved;
    // Whoever has built something before there were two towns finds it where it was.
    return localStorage.getItem('tiny-havoc-town') || localStorage.getItem('tiny-havoc-home') ? 'yard' : 'winter';
  } catch {
    return 'winter';
  }
}
let now = first();
export const townNow = (): TownId => now;
const listeners: (() => void)[] = [];
/** Is called whenever the player comes into another town. */
export const onMove = (listener: () => void): void => void listeners.push(listener);
export function moveTo(id: TownId): void {
  if (id === now) return;
  now = id;
  listeners.forEach((listener) => listener());
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Forgotten when the page is closed.
  }
}
/** Does something with the plots of another town and comes back; nothing of it is drawn. */
export function inTown<T>(id: TownId, work: () => T): T {
  const before = now;
  now = id;
  try {
    return work();
  } finally {
    now = before;
  }
}
