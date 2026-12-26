import { lastCar, lastMap, rememberCar, rememberMap } from '../garage/profile';
import { WORLDS, trackOpen } from '../career/worlds';
import { mapFromAddress } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { SPECS } from '../vehicles/specs';

/** Any of the list but the one from last time. */
function another<T>(list: readonly T[], last: T | undefined): T {
  const rest = list.filter((one) => one !== last);
  return (rest[Math.floor(Math.random() * rest.length)] ?? last) as T;
}

/** Every visit starts with another car. `?car=tank` opens one directly. */
export function dealtCar(): number {
  const wanted = new URLSearchParams(location.search).get('car')?.toLowerCase();
  const car = SPECS.find(({ name }) => name.toLowerCase() === wanted) ?? another(SPECS, SPECS[lastCar()]);
  const index = SPECS.indexOf(car);
  rememberCar(index);
  return index;
}

/** Every visit starts on another open track, unless the address names one. */
export function dealtMap(): TrackPlan {
  const named = mapFromAddress();
  if (named) return named;
  const open = WORLDS.flatMap((world) => world.tracks.filter((_, i) => trackOpen(world, i)));
  const map = another(open, open.find(({ name }) => name === lastMap()));
  rememberMap(map.name);
  return map;
}
