import type { ModeId } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { MODES } from '../modes/modes';
import { isOfDay, trackOfDay } from './daily';
import { WORLDS, modeOpen, trackOpen, worldOf, worldOpen } from './worlds';

// What comes after a race: the next mode on the same track, after the last one the next track, after the last track the next world.
export interface Step { track: TrackPlan; mode: ModeId; open: boolean }

export function stepAfter(track: TrackPlan, mode: ModeId): Step | undefined {
  const world = worldOf(track);
  if (!world) return undefined; // a track of the player or a hidden one
  const next = MODES[MODES.findIndex(({ id }) => id === mode) + 1];
  if (next) return { track, mode: next.id, open: modeOpen(track, next.id) || isOfDay(track, next.id) };
  const at = world.tracks.indexOf(track) + 1;
  const near = world.tracks[at];
  if (near) return { track: near, mode: 'race', open: trackOpen(world, at) || trackOfDay().track === near };
  const beyond = WORLDS[WORLDS.indexOf(world) + 1];
  const first = beyond?.tracks[0];
  return beyond && first ? { track: first, mode: 'race', open: worldOpen(beyond) } : undefined;
}
