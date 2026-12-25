import { USUAL, type Skill } from '../ai/skill';
import type { Racer } from './types';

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
  deeds: { spins: 0, supers: 0, crates: 0, jumps: 0, shortcuts: 0 }, // what else the player did, for the tasks of the day
  rivals: USUAL as Skill,
};

/** Everybody by place: finished cars first, then by distance. */
export function standings(): Racer[] {
  const racing = state.racers.filter((r) => !r.finished).sort((a, b) => b.progress - a.progress);
  return [...state.finishOrder, ...racing];
}
