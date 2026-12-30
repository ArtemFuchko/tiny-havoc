import type { ModeId } from '../core/types';
import type { Text } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import { JUNGLE } from '../maps/plans/jungle';
import { WINTER } from '../maps/plans/winter';
import { YARD } from '../maps/plans/yard';
import { SPECS } from '../vehicles/specs';
import { allMedals, medalsOf } from './medals';
import { career } from './store';

// Worlds, their tracks and what is open. A track opens when the one before it has been raced, a mode with a medal in the mode before it, a world with medals anywhere.
export type WorldId = 'winter' | 'yard' | 'jungle';
export interface World { id: WorldId; name: Text; tracks: readonly TrackPlan[]; needs: number }
export const WORLDS: readonly World[] = [
  { id: 'winter', name: 'Winter', tracks: WINTER, needs: 0 },
  { id: 'yard', name: 'Yard', tracks: YARD, needs: 8 },
  { id: 'jungle', name: 'Jungle', tracks: JUNGLE, needs: 30 },
];
export const MODES: readonly ModeId[] = ['race', 'hunt', 'ghost', 'knockout'];
/** The mode in which every track of a world is met for the first time; it is always open there. Something new comes now and then, the final is a race. */
const USUAL: Record<WorldId, readonly ModeId[]> = {
  winter: ['race', 'race', 'hunt', 'race', 'race'],
  yard: ['race', 'knockout', 'race', 'hunt', 'race'],
  jungle: ['race', 'hunt', 'race', 'knockout', 'race'],
};
const MEDALS_EACH = 3; // in one mode on one track

/** `?all` opens everything in this browser, for testing. */
const OPEN = 'tiny-havoc-all';
let everything = false;
try {
  if (new URLSearchParams(location.search).has('all')) localStorage.setItem(OPEN, '1');
  everything = localStorage.getItem(OPEN) === '1';
} catch {
  // Storage is blocked, the usual rules hold.
}

export const everythingOpen = (): boolean => everything;
const any = (track: TrackPlan, mode: ModeId): boolean => SPECS.some(({ name }) => medalsOf(name, track.name, mode).some(Boolean));
export const worldOf = (plan: TrackPlan): World | undefined => WORLDS.find(({ tracks }) => tracks.includes(plan));
export const worldOpen = ({ needs }: World): boolean => everything || allMedals() >= needs;
/** Has anybody finished a race here, with any car? */
export const raced = ({ name }: TrackPlan): boolean => career.raced.includes(name) || MODES.some((mode) => SPECS.some((car) => medalsOf(car.name, name, mode).some(Boolean)));
export function usualMode(track: TrackPlan): ModeId {
  const world = worldOf(track);
  return (world && USUAL[world.id][world.tracks.indexOf(track)]) ?? 'race';
}
export function trackOpen(world: World, at: number): boolean {
  const before = world.tracks[at - 1];
  return everything || (worldOpen(world) && (!before || raced(before)));
}
export function modeOpen(track: TrackPlan, mode: ModeId): boolean {
  const before = MODES[MODES.indexOf(mode) - 1];
  return everything || !before || mode === usualMode(track) || any(track, before);
}

export const medalsOfCar = (car: string, world: World): number => world.tracks.reduce((sum, { name }) => sum + MODES.reduce((n, mode) => n + medalsOf(car, name, mode).filter(Boolean).length, 0), 0);
export const fullCar = ({ tracks }: World): number => tracks.length * MODES.length * MEDALS_EACH;
export const medalsOfWorld = (world: World): number => SPECS.reduce((sum, { name }) => sum + medalsOfCar(name, world), 0);
export const fullWorld = (world: World): number => fullCar(world) * SPECS.length;
/** Medals won in a world so far, with all cars. */
export const medalsIn = (id: WorldId): number => medalsOfWorld(WORLDS.find((world) => world.id === id) as World);
/** Every medal with every car. */
export const worldDone = (world: World): boolean => medalsOfWorld(world) >= fullWorld(world);

/** The first race of a world where this car still misses a medal and that can be driven now. */
export function wanted(car: string, world: World): { track: TrackPlan; mode: ModeId } | null {
  for (const [i, track] of world.tracks.entries()) for (const mode of MODES) {
    if (trackOpen(world, i) && modeOpen(track, mode) && !medalsOf(car, track.name, mode).every(Boolean)) return { track, mode };
  }
  return null;
}
