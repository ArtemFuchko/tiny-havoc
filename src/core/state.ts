import type { Racer } from './types';

export const LAPS = 4;

// One mutable race state shared by all systems.
export const state = {
  running: false,
  countdown: 0,
  elapsed: 0,
  player: null as Racer | null,
  racers: [] as Racer[],
  finishOrder: [] as Racer[],
  damageFlash: 0,
  hits: 0, // rivals the player has hit in this race
};

/** Everybody by place: finished cars first, then by distance. */
export function standings(): Racer[] {
  const racing = state.racers.filter((r) => !r.finished).sort((a, b) => b.progress - a.progress);
  return [...state.finishOrder, ...racing];
}
