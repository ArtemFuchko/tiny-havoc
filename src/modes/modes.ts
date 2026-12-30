import type { ModeId } from '../core/types';
import type { Text } from '../i18n';
import type { ActionId, SuperId } from '../vehicles/specs';

// Four ways to drive the same track. How they decide who has won is in `referee`.
export interface Mode { id: ModeId; name: Text; text: Text }
export const MODES: readonly Mode[] = [
  { id: 'race', name: 'Race', text: 'Be the first at the finish.' },
  { id: 'hunt', name: 'Hunt', text: 'Hit more rivals than anybody else in 75 seconds. Weapons load by themselves.' },
  { id: 'ghost', name: 'Ghost', text: 'You are alone on the track. Beat the ghost, no weapons.' },
  { id: 'knockout', name: 'Knockout', text: 'Every 10 seconds the last car blows up. Be the one that is left.' },
];
export const modeOf = (id: ModeId): Mode => MODES.find((m) => m.id === id) as Mode;

export const HUNT_TIME = 75; // seconds
/** Seconds for a new charge in a hunt: long enough to feel that a weapon is empty. Weapons that find their target by themselves load slowly. */
export const HUNT_LOAD: Record<ActionId, number> = { turbo: 7.7, plasma: 3, spikes: 3, tyre: 5, ball: 3, mine: 3.5, heart: 8.3, rocket: 9.4 };
/** How much faster a super fills in a hunt, so that every car can win. */
export const HUNT_SUPER: Record<SuperId, number> = { oil: 1, swap: 1.4, harpoon: 1.6, carousel: 1, hearts: 1, broadside: 1.8, airstrike: 1, ram: 1.75 };
export const FIRST_FUSE = 14; // seconds until the first car blows up
export const SLOW_FUSE = 24; // and in the lowest leagues, where nobody should be out before he has raced
export const FUSE = 10; // and every next one
