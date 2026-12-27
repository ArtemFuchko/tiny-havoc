import type { Text } from '../i18n';
import { career, saveCareer } from './store';

// Every car collects its own cups, all of them together decide the league.
export interface League { name: Text; from: number }
export const LEAGUES: readonly League[] = [
  { name: 'Cardboard league', from: 0 },
  { name: 'Wooden league', from: 60 },
  { name: 'Tin league', from: 160 },
  { name: 'Bronze league', from: 320 },
  { name: 'Silver league', from: 560 },
  { name: 'Golden league', from: 900 },
  { name: 'Havoc league', from: 1400 },
];

/** Cups for places 1 to 8. A new car cannot lose any, a famous one wins less and loses more. */
const LADDER: readonly { below: number; gives: readonly number[] }[] = [
  { below: 40, gives: [10, 8, 6, 4, 3, 2, 1, 0] },
  { below: 120, gives: [10, 7, 5, 3, 0, -1, -3, -4] },
  { below: 250, gives: [9, 6, 4, 1, -1, -3, -5, -6] },
  { below: Infinity, gives: [8, 5, 2, 0, -3, -5, -7, -9] },
];

export const cupsOf = (car: string): number => career.cups[car] ?? 0;
export const allCups = (): number => Object.values(career.cups).reduce((sum, n) => sum + n, 0);
export const leagueAt = (cups: number): number => LEAGUES.filter(({ from }) => cups >= from).length - 1;
export const league = (): number => leagueAt(allCups());

/** What this place would change. */
export function cupsFor(car: string, place: number): number {
  const now = cupsOf(car);
  const step = LADDER.find(({ below }) => now < below)?.gives[place - 1] ?? 0;
  return Math.max(-now, step);
}

export interface Gain { change: number; before: number; after: number; risen: boolean }
/** Counts a race and tells what has changed in all cups together. A new league comes with a box. */
export function giveCups(car: string, place: number): Gain {
  const before = allCups();
  const change = cupsFor(car, place);
  career.cups[car] = cupsOf(car) + change;
  const after = before + change;
  const risen = leagueAt(after) > career.best;
  if (risen) {
    career.best = leagueAt(after);
    career.boxes++;
  }
  saveCareer();
  return { change, before, after, risen };
}
