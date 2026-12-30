import { setMood, type Mood } from '../core/renderer';
import { airOf } from './airs';
import { buildGantry } from './gantry';
import { groundReady } from './ground';
import type { TrackPlan } from './plan';
import { JUNGLE } from './plans/jungle';
import { WINTER } from './plans/winter';
import { YARD } from './plans/yard';
import { useTrack } from './track';
import { buildWinter } from './winter';
import { buildYard } from './yard';
import { buildJungle } from './jungle';
import { clearWorld } from './world';

const BUILD: Record<TrackPlan['theme'], () => void | Promise<void>> = { winter: buildWinter, yard: buildYard, jungle: buildJungle };

let current: TrackPlan | null = null;
let ready: Promise<void> = Promise.resolve();
/** Resolves when everything on the current map has arrived. */
export const mapReady = (): Promise<void> => ready;

/** Light and air of the current map. */
export const moodNow = (plan = current ?? WINTER[0] as TrackPlan): Mood => airOf(plan).mood;

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  current = plan;
  clearWorld();
  useTrack(plan);
  setMood(moodNow());
  ready = Promise.resolve(BUILD[plan.theme]()).then(() => groundReady()).then(() => undefined);
  buildGantry();
  return true;
}

/** `?track=frozen`, the beginning of any name, opens a track directly. */
export function mapFromAddress(): TrackPlan | undefined {
  const asked = new URLSearchParams(location.search).get('track')?.toLowerCase() || '-';
  if (asked === 'snow') return WINTER[0]; // its address before it moved into the world
  return [...WINTER, ...YARD, ...JUNGLE].find(({ name }) => name.toLowerCase().startsWith(asked));
}
