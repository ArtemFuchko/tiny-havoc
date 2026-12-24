import { setMood, type Mood } from '../core/renderer';
import { buildGantry } from './gantry';
import { buildGarage } from './garage';
import type { TrackPlan } from './plan';
import { GARAGE } from './plans/garage';
import { PROVING } from './plans/proving';
import { STADIUM } from './plans/stadium';
import { buildStadium } from './stadium';
import { useTrack } from './track';
import { clearWorld } from './world';

/** Maps the player can choose. */
export const MAPS: readonly TrackPlan[] = [STADIUM, GARAGE];

const THEMES: Record<TrackPlan['theme'], { mood: Mood; build: () => void }> = {
  stadium: { mood: { haze: '#a9cfe0', near: 90, far: 430, sky: '#d9ecff', ground: '#77704f', ambient: 1.5, sun: '#ffe9c4', power: 3 }, build: buildStadium },
  garage: { mood: { haze: '#a98a68', near: 160, far: 820, sky: '#ffe6c4', ground: '#6a5344', ambient: 1.55, sun: '#ffdba8', power: 2.9 }, build: buildGarage },
};

let current: TrackPlan | null = null;

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  current = plan;
  clearWorld();
  useTrack(plan);
  const { mood, build } = THEMES[plan.theme];
  setMood(mood);
  build();
  buildGantry();
  return true;
}

/** `?track=garage` opens a map directly, `?track=proving` the test track. */
export const mapFromAddress = (): TrackPlan | undefined =>
  [...MAPS, PROVING].find(({ name }) => name.toLowerCase().startsWith(new URLSearchParams(location.search).get('track')?.toLowerCase() || '-'));
