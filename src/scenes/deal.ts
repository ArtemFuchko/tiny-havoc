import { stepAfter } from '../career/onward';
import { WORLDS } from '../career/worlds';
import { lastCar, lastMap, rememberCar } from '../garage/profile';
import { mapFromAddress } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { SPECS } from '../vehicles/specs';
import { dealTrack } from './world';

/** The first visit deals a random car, so not everybody begins with the red one; later the last one waits. `?car=tank` opens one directly. */
export function dealtCar(): number {
  const wanted = new URLSearchParams(location.search).get('car')?.toLowerCase();
  const named = SPECS.findIndex(({ name }) => name.toLowerCase() === wanted);
  const last = SPECS[lastCar()] ? lastCar() : Math.floor(Math.random() * SPECS.length);
  const index = named < 0 ? last : named;
  rememberCar(index);
  return index;
}

/** What PLAY begins with: the next new track or the nearest medal of this car, unless the address names a track. */
export function dealtTrack(car: number): TrackPlan {
  const tracks = WORLDS.flatMap((world) => world.tracks);
  const last = (tracks.find(({ name }) => name === lastMap()) ?? tracks[0]) as TrackPlan;
  const named = mapFromAddress();
  const next = named ? { track: named, mode: 'race' as const } : stepAfter(last, SPECS[car]?.name ?? '');
  dealTrack(next);
  return next.track;
}
