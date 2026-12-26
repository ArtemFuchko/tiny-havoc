import type { ModeId } from '../core/types';
import type { ActionId } from '../vehicles/specs';

// Four ways to drive the same track. How they decide who has won is in `referee`.
export interface Mode { id: ModeId; name: string; text: string }
export const MODES: readonly Mode[] = [
  { id: 'race', name: 'Race', text: 'Be the first at the finish.' },
  { id: 'hunt', name: 'Hunt', text: 'Hit more rivals than anybody else in 75 seconds. Weapons load by themselves, and the turbo of Speedster burns.' },
  { id: 'ghost', name: 'Ghost', text: 'You are alone on the track. Beat the ghost, no weapons.' },
  { id: 'knockout', name: 'Knockout', text: 'Every 10 seconds the last car blows up. Be the one that is left.' },
];
export const modeOf = (id: ModeId): Mode => MODES.find((m) => m.id === id) as Mode;

export const HUNT_TIME = 75; // seconds
/** Seconds for a new charge in a hunt. Weapons that find their target by themselves load slowly, so every car can win. */
export const HUNT_LOAD: Record<ActionId, number> = { turbo: 1.7, plasma: 1.7, spikes: 2.8, tyre: 11, ball: 1.8, mine: 1.9, heart: 19, rocket: 25 };
export const FIRST_FUSE = 14; // seconds until the first car blows up
export const FUSE = 10; // and every next one
