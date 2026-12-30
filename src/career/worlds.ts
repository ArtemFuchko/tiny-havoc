import type { ModeId } from '../core/types';
import type { Text } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import { JUNGLE } from '../maps/plans/jungle';
import { WINTER } from '../maps/plans/winter';
import { YARD } from '../maps/plans/yard';
import { SPECS } from '../vehicles/specs';
import { allMedals, medalsOf } from './medals';

// Worlds, their tracks and what is open. A track opens with a medal on the one before it, a mode with a medal in the mode before it, a world with medals anywhere.
export type WorldId = 'winter' | 'yard' | 'jungle';
export interface World { id: WorldId; name: Text; tracks: readonly TrackPlan[]; needs: number }
export const WORLDS: readonly World[] = [
  { id: 'winter', name: 'Winter', tracks: WINTER, needs: 0 },
  { id: 'yard', name: 'Yard', tracks: YARD, needs: 15 },
  { id: 'jungle', name: 'Jungle', tracks: JUNGLE, needs: 40 },
];
const ORDER: readonly ModeId[] = ['race', 'hunt', 'ghost', 'knockout'];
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
export function trackOpen(world: World, at: number): boolean {
  const before = world.tracks[at - 1];
  return everything || (worldOpen(world) && (!before || ORDER.some((mode) => any(before, mode))));
}
export function modeOpen(track: TrackPlan, mode: ModeId): boolean {
  const before = ORDER[ORDER.indexOf(mode) - 1];
  return everything || !before || any(track, before);
}

export const medalsOfCar = (car: string, world: World): number => world.tracks.reduce((sum, { name }) => sum + ORDER.reduce((n, mode) => n + medalsOf(car, name, mode).filter(Boolean).length, 0), 0);
export const fullCar = ({ tracks }: World): number => tracks.length * ORDER.length * MEDALS_EACH;
export const medalsOfWorld = (world: World): number => SPECS.reduce((sum, { name }) => sum + medalsOfCar(name, world), 0);
export const fullWorld = (world: World): number => fullCar(world) * SPECS.length;
/** Medals won in a world so far, with all cars. */
export const medalsIn = (id: WorldId): number => medalsOfWorld(WORLDS.find((world) => world.id === id) as World);
/** Every medal with every car. */
export const worldDone = (world: World): boolean => medalsOfWorld(world) >= fullWorld(world);

/** The first open track without all medals of this car, that is where a new visit starts. */
export function nextTrack(car: string): TrackPlan {
  for (const world of WORLDS) for (const [i, track] of world.tracks.entries()) {
    if (trackOpen(world, i) && !medalsOf(car, track.name, 'race').every(Boolean)) return track;
  }
  return WINTER[0] as TrackPlan;
}
/** The first race of a world where this car still misses a medal and that can be driven now. */
export function wanted(car: string, world: World): { track: TrackPlan; mode: ModeId } | null {
  for (const [i, track] of world.tracks.entries()) for (const mode of ORDER) {
    if (trackOpen(world, i) && modeOpen(track, mode) && !medalsOf(car, track.name, mode).every(Boolean)) return { track, mode };
  }
  return null;
}
