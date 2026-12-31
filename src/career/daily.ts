import type { ModeId } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { JUNGLE } from '../maps/plans/jungle';
import { WINTER } from '../maps/plans/winter';
import { YARD } from '../maps/plans/yard';
import { career } from './store';
import { diceOf, today, turnPage } from './tasks';

// Reasons to come back every day: a track with double stars, and double stars for the first race of every car.
const TRACKS = [...WINTER, ...YARD, ...JUNGLE];
const MODES: readonly ModeId[] = ['race', 'hunt', 'ghost', 'knockout'];

/** The same for everybody on the same day; it can be raced even if it or its world is not open yet. */
export function trackOfDay(day = today()): { track: TrackPlan; mode: ModeId } {
  const dice = diceOf(`${day}track`);
  return { track: TRACKS[dice % TRACKS.length] as TrackPlan, mode: MODES[(dice >>> 8) % MODES.length] as ModeId };
}
const nextDay = (): string => { const day = new Date(); day.setDate(day.getDate() + 1); return day.toLocaleDateString('sv'); };
export const trackTomorrow = (): TrackPlan => trackOfDay(nextDay()).track;
export const isOfDay = (track: TrackPlan, mode: ModeId): boolean => { const day = trackOfDay(); return day.track === track && day.mode === mode; };

/** Has this car not raced yet today? */
export function firstToday(car: string): boolean {
  turnPage();
  return !career.cars.includes(car);
}

/** How many times the usual stars a race brings. */
export const starsTimes = (car: string, track: TrackPlan, mode: ModeId): number => (firstToday(car) ? 2 : 1) * (isOfDay(track, mode) ? 2 : 1);
