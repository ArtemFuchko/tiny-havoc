import { warm } from '../core/models';
import { setMood, type Mood } from '../core/renderer';
import { airOf } from './airs';
import { buildGantry } from './gantry';
import { groundReady } from './ground';
import type { SetName } from './kit';
import type { TrackPlan } from './plan';
import { JUNGLE } from './plans/jungle';
import { WINTER } from './plans/winter';
import { YARD } from './plans/yard';
import { useTrack } from './track';
import { buildJungle, jungleSets } from './jungle';
import { buildWinter, winterSets } from './winter';
import { buildYard, yardSets } from './yard';
import { clearWorld, world } from './world';

const BUILD: Record<TrackPlan['theme'], () => void | Promise<void>> = { winter: buildWinter, yard: buildYard, jungle: buildJungle };

let current: TrackPlan | null = null;
let ready: Promise<void> = Promise.resolve();
/** Resolves when everything on the current map has arrived. */
export const mapReady = (): Promise<void> => ready;

/** The track is there already, or will be in a moment. */
export const isOpen = (plan: TrackPlan): boolean => plan === current;

/** Light and air of the current map. */
export const moodNow = (plan = current ?? WINTER[0] as TrackPlan): Mood => airOf(plan).mood;

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  current = plan;
  clearWorld();
  useTrack(plan);
  if (world.visible) setMood(moodNow()); // otherwise the town lies in front of it and has a sky of its own
  ready = Promise.resolve(BUILD[plan.theme]()).then(() => groundReady()).then(() => undefined);
  ready.catch(() => current === plan && (current = null)); // the network was gone, the next try builds it anew
  buildGantry();
  return true;
}

const FILES: Record<TrackPlan['theme'], readonly [surfaces: string, sets: (plan: TrackPlan) => readonly SetName[]]> = { winter: ['w_', winterSets], yard: ['y_', yardSets], jungle: ['j_', jungleSets] };
/** Fetches what another track needs while this one is being raced. */
export function fetchAhead(plan: TrackPlan): void {
  const [surfaces, sets] = FILES[plan.theme];
  warm([`surfaces/${surfaces}`, ...sets(plan).flatMap((set) => [`maps/${set}.`, `maps/${set}_`])]);
}

/** `?track=frozen`, the beginning of any name, opens a track directly. */
export function mapFromAddress(): TrackPlan | undefined {
  const asked = new URLSearchParams(location.search).get('track')?.toLowerCase() || '-';
  if (asked === 'snow') return WINTER[0]; // its address before it moved into the world
  return [...WINTER, ...YARD, ...JUNGLE].find(({ name }) => name.toLowerCase().startsWith(asked));
}
