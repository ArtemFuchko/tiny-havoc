import { setMood, type Mood } from '../core/renderer';
import { buildGantry } from './gantry';
import { groundReady } from './ground';
import type { TrackPlan } from './plan';
import { WINTER } from './plans/winter';
import { YARD } from './plans/yard';
import { useTrack } from './track';
import { buildWinter } from './winter';
import { AIRS, airOf } from './winter/airs';
import { buildYard } from './yard';
import { clearWorld } from './world';

const THEMES: Record<TrackPlan['theme'], { mood: Mood; build: () => void | Promise<void> }> = {
  winter: { mood: AIRS.night.mood, build: buildWinter },
  yard: { mood: { haze: '#c4e2ee', near: 200, far: 860, sky: '#e8f4ff', ground: '#b8925c', ambient: 1.7, sun: '#fff0cc', power: 3.1 }, build: buildYard },
};

let current: TrackPlan | null = null;
let ready: Promise<void> = Promise.resolve();
/** Resolves when everything on the current map has arrived. */
export const mapReady = (): Promise<void> => ready;

/** Light and air of the current map. */
export const moodNow = (plan = current ?? WINTER[0] as TrackPlan): Mood => (plan.air ? airOf(plan).mood : THEMES[plan.theme].mood);

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  current = plan;
  clearWorld();
  useTrack(plan);
  setMood(moodNow());
  ready = Promise.resolve(THEMES[plan.theme].build()).then(() => groundReady()).then(() => undefined);
  buildGantry();
  return true;
}

/** `?track=frozen`, the beginning of any name, opens a track directly. */
export function mapFromAddress(): TrackPlan | undefined {
  const asked = new URLSearchParams(location.search).get('track')?.toLowerCase() || '-';
  if (asked === 'snow') return WINTER[0]; // its address before it moved into the world
  return [...WINTER, ...YARD].find(({ name }) => name.toLowerCase().startsWith(asked));
}
