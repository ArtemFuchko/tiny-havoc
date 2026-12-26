import { ownTracks } from '../builder/store';
import { setMood, type Mood } from '../core/renderer';
import { buildDesk } from './desk';
import { useOwn } from './desk/own';
import { buildGantry } from './gantry';
import { buildGarage } from './garage';
import { groundReady } from './ground';
import type { TrackPlan } from './plan';
import { DESK } from './plans/desk';
import { GARAGE } from './plans/garage';
import { PROVING } from './plans/proving';
import { SNOW } from './plans/snow';
import { STADIUM } from './plans/stadium';
import { STREET } from './plans/street';
import { buildStadium } from './stadium';
import { buildStreet } from './street';
import { WINTER } from './plans/winter';
import { YARD } from './plans/yard';
import { useTrack } from './track';
import { buildWinter } from './winter';
import { buildYard } from './yard';
import { clearWorld } from './world';

/** Maps the player can choose. The Stadium is being reworked and comes back later. */
export const MAPS: readonly TrackPlan[] = [GARAGE, STREET, DESK];

/** A map of the game, not a track of the player. */
export const isMain = (plan: TrackPlan): boolean => MAPS.includes(plan) || WINTER.includes(plan) || YARD.includes(plan) || plan === STADIUM || plan === SNOW;

const THEMES: Record<TrackPlan['theme'], { mood: Mood; build: () => void | Promise<void> }> = {
  stadium: { mood: { haze: '#a9cfe0', near: 90, far: 430, sky: '#d9ecff', ground: '#77704f', ambient: 1.5, sun: '#ffe9c4', power: 3 }, build: buildStadium },
  garage: { mood: { haze: '#d2ab7c', near: 190, far: 900, sky: '#fff0da', ground: '#a07a58', ambient: 2.35, sun: '#ffe0b0', power: 3.2 }, build: buildGarage },
  street: { mood: { haze: '#5f8bdc', near: 170, far: 880, sky: '#b4ccff', ground: '#5d74c4', ambient: 1.9, sun: '#ffe9d2', power: 2 }, build: buildStreet },
  winter: { mood: { haze: '#4a72d2', near: 190, far: 820, sky: '#a9c1ff', ground: '#5468c0', ambient: 1.8, sun: '#e6eaff', power: 2 }, build: buildWinter },
  yard: { mood: { haze: '#c4e2ee', near: 200, far: 860, sky: '#e8f4ff', ground: '#b8925c', ambient: 1.7, sun: '#fff0cc', power: 3.1 }, build: buildYard },
  desk: { mood: { haze: '#d6ecf8', near: 300, far: 1300, sky: '#ffffff', ground: '#d8a26c', ambient: 1.85, sun: '#fff0d4', power: 2.6 }, build: buildDesk },
};

let current: TrackPlan | null = null;
let ready: Promise<void> = Promise.resolve();
/** Resolves when everything on the current map has arrived. */
export const mapReady = (): Promise<void> => ready;

/** Light and air of the current map. */
export const moodNow = (): Mood => THEMES[(current ?? GARAGE).theme].mood;

/** Tears the old map down and puts the new one together. */
export function openMap(plan: TrackPlan): boolean {
  if (plan === current) return false;
  const same = plan.theme === 'desk' && current?.theme === 'desk'; // all tracks of the desk stand there together
  current = plan;
  if (plan.theme === 'desk') useOwn(plan);
  if (same) {
    useTrack(plan);
    return true;
  }
  clearWorld();
  useTrack(plan);
  const { mood, build } = THEMES[plan.theme];
  setMood(mood);
  ready = Promise.resolve(build()).then(() => groundReady()).then(() => undefined);
  if (plan.theme !== 'desk') buildGantry(); // on the desk every track has its own
  return true;
}

/** `?track=garage` opens a map directly; so do the hidden ones, `?track=stadium` and `?track=proving` (test track). */
export const mapFromAddress = (): TrackPlan | undefined =>
  [SNOW, ...MAPS, ...WINTER, ...YARD, STADIUM, PROVING, ...ownTracks().map((t) => t.plan)].find(({ name }) => name.toLowerCase().startsWith(new URLSearchParams(location.search).get('track')?.toLowerCase() || '-'));
