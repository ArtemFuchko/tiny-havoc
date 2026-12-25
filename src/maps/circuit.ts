import { setMood, type Mood } from '../core/renderer';
import { buildDesk } from './desk';
import { buildGantry } from './gantry';
import { buildGarage } from './garage';
import type { TrackPlan } from './plan';
import { DESK } from './plans/desk';
import { GARAGE } from './plans/garage';
import { PROVING } from './plans/proving';
import { STADIUM } from './plans/stadium';
import { STREET } from './plans/street';
import { buildStadium } from './stadium';
import { buildStreet } from './street';
import { useTrack } from './track';
import { clearWorld } from './world';

/** Maps the player can choose, the first one is where a new player starts. The Stadium is being reworked and comes back later. */
export const MAPS: readonly TrackPlan[] = [GARAGE, STREET, DESK];

const THEMES: Record<TrackPlan['theme'], { mood: Mood; build: () => void | Promise<void> }> = {
  stadium: { mood: { haze: '#a9cfe0', near: 90, far: 430, sky: '#d9ecff', ground: '#77704f', ambient: 1.5, sun: '#ffe9c4', power: 3 }, build: buildStadium },
  garage: { mood: { haze: '#d2ab7c', near: 190, far: 900, sky: '#fff0da', ground: '#a07a58', ambient: 2.35, sun: '#ffe0b0', power: 3.2 }, build: buildGarage },
  street: { mood: { haze: '#5f8bdc', near: 170, far: 880, sky: '#b4ccff', ground: '#5d74c4', ambient: 1.9, sun: '#ffe9d2', power: 2 }, build: buildStreet },
  desk: { mood: { haze: '#d6ecf8', near: 300, far: 1300, sky: '#ffffff', ground: '#d8a26c', ambient: 1.85, sun: '#fff0d4', power: 2.6 }, build: buildDesk },
};

let current: TrackPlan | null = null;
let ready: Promise<void> = Promise.resolve();
/** Resolves when everything on the current map has arrived. */
export const mapReady = (): Promise<void> => ready;

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  current = plan;
  clearWorld();
  useTrack(plan);
  const { mood, build } = THEMES[plan.theme];
  setMood(mood);
  ready = Promise.resolve(build());
  buildGantry();
  return true;
}

/** `?track=garage` opens a map directly; so do the hidden ones, `?track=stadium` and `?track=proving` (test track). */
export const mapFromAddress = (): TrackPlan | undefined =>
  [...MAPS, STADIUM, PROVING].find(({ name }) => name.toLowerCase().startsWith(new URLSearchParams(location.search).get('track')?.toLowerCase() || '-'));
