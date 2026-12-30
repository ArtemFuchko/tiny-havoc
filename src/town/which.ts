import { keep, recall } from '../platform/keep';
import type { TownId } from './plans';

// Which of the towns the player is in. Every world has its own, with plots and things of its own.
export const TOWNS: readonly TownId[] = ['winter', 'yard', 'jungle'];
const KEY = 'tiny-havoc-place';

// Whoever has built something before there were two towns finds it where it was.
let now: TownId = TOWNS.find((id) => id === recall(KEY)) ?? (recall('tiny-havoc-town') || recall('tiny-havoc-home') ? 'yard' : 'winter');
export const townNow = (): TownId => now;
const listeners: (() => void)[] = [];
/** Is called whenever the player comes into another town. */
export const onMove = (listener: () => void): void => void listeners.push(listener);
export function moveTo(id: TownId): void {
  if (id === now) return;
  now = id;
  listeners.forEach((listener) => listener());
  keep(KEY, id);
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
