import type { ModeId } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { medalsOf } from './medals';
import { MODES, WORLDS, modeOpen, raced, trackOpen, usualMode, worldOf, worldOpen, type World } from './worlds';

// What comes after a race, and what waits for a player who comes back. First the big tour: every race of it is a new track, and new modes come along the way,
// so nobody drives the same road twice in the first ten minutes. After it the way leads to the nearest medal that the car still misses, always on another track.
export interface Step { track: TrackPlan; mode: ModeId }

/** The next new track of the worlds that are open. */
function tour(besides?: TrackPlan): Step | null {
  for (const world of WORLDS) {
    if (!worldOpen(world)) continue;
    const track = world.tracks.find((one) => one !== besides && !raced(one));
    if (track) return { track, mode: usualMode(track) };
  }
  return null;
}

/** The tracks of a world, beginning behind this one, which comes last. */
function from(track: TrackPlan, { tracks }: World): readonly TrackPlan[] {
  const at = tracks.indexOf(track) + 1;
  return [...tracks.slice(at), ...tracks.slice(0, at)];
}
function missing(car: string, track: TrackPlan): Step | null {
  const here = worldOf(track);
  for (const world of [...WORLDS].sort((a, b) => Number(b === here) - Number(a === here))) for (const next of from(track, world)) {
    if (!trackOpen(world, world.tracks.indexOf(next))) continue;
    const mode = MODES.find((one) => modeOpen(next, one) && !medalsOf(car, next.name, one).every(Boolean));
    if (mode) return { track: next, mode };
  }
  return null;
}

/** Where NEXT leads after a race on this track, and PLAY on the next visit. */
export const stepAfter = (track: TrackPlan, car: string): Step => tour() ?? missing(car, track) ?? { track: from(track, worldOf(track) ?? (WORLDS[0] as World))[0] ?? track, mode: 'race' };
/** The track that most likely comes after the race that is going on now. */
export const trackAhead = (track: TrackPlan, car: string): TrackPlan => (tour(track) ?? stepAfter(track, car)).track;
