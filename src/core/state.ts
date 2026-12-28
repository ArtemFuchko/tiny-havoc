import { USUAL, type Skill } from '../ai/skill';
import type { ModeId, Racer } from './types';

// One mutable race state shared by all systems.
export const state = {
  running: false,
  countdown: 0,
  elapsed: 0,
  player: null as Racer | null,
  racers: [] as Racer[],
  runner: null as Racer | null, // drives ahead of the player without taking part: nobody can hit it, it has no place
  finishOrder: [] as Racer[],
  damageFlash: 0,
  mode: 'race' as ModeId,
  fuse: 0, // seconds until the last car of a knockout blows up
  deeds: { spins: 0, supers: 0, crates: 0, jumps: 0, shortcuts: 0 }, // what else the player did, for the tasks of the day
  news: '', // what has just happened where the player does not look, `ui/tips` says it
  rivals: USUAL as Skill,
};

/** Who drives in front of all others on the road, `but` one. In a hunt that is not the first place, there hits count. */
export const foremost = (but?: Racer): Racer | undefined =>
  state.racers.filter((r) => r !== but && !r.finished).reduce<Racer | undefined>((first, r) => (first && first.progress >= r.progress ? first : r), undefined);

/** Everybody by place: finished cars first, then by distance. In a hunt hits count, in a knockout whoever has blown up comes last. */
export function standings(): Racer[] {
  const ahead = state.racers.filter((r) => !r.finished).sort((a, b) => (state.mode === 'hunt' ? b.hits - a.hits : 0) || b.progress - a.progress);
  return state.mode === 'knockout' ? [...ahead, ...[...state.finishOrder].reverse()] : [...state.finishOrder, ...ahead];
}
