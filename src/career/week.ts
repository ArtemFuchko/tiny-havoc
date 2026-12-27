import type { Text } from '../i18n';
import type { ThingId } from '../town/things';
import { career, saveCareer } from './store';
import type { Deeds } from './tasks';

// One larger task for a whole week, the same for everybody. Its prize is a thing that no star can buy; every six weeks it comes back.
export interface Event { text: Text; goal: number; prize: ThingId; counts: (deeds: Deeds, medals: number) => number }
const yes = (is: boolean): number => (is ? 1 : 0);

const EVENTS: readonly Event[] = [
  { text: 'Win 5 hunts', goal: 5, prize: 'e_robot', counts: ({ mode, place }) => yes(mode === 'hunt' && place === 1) },
  { text: 'Win 20 medals', goal: 20, prize: 'e_balloon', counts: (_, medals) => medals },
  { text: 'Hit rivals 80 times', goal: 80, prize: 'e_ufo', counts: ({ hits }) => hits },
  { text: 'Win 5 knockouts', goal: 5, prize: 'e_arcade', counts: ({ mode, place }) => yes(mode === 'knockout' && place === 1) },
  { text: 'Collect 120 crates', goal: 120, prize: 'e_duck', counts: ({ crates }) => crates },
  { text: 'Finish in the top 3 with 6 cars', goal: 6, prize: 'e_dino', counts: ({ car, place }) => yes(place <= 3 && !career.weekCars.includes(car)) },
];

const DAY = 86_400_000;
const FIRST_MONDAY = 4; // days after the first of January 1970, which was a Thursday
/** Days since the beginning of time in the player's own time zone. */
const dayNow = (now = new Date()): number => Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / DAY);
const weekNow = (): number => Math.floor((dayNow() - FIRST_MONDAY) / 7);

/** Last week's progress is over. */
function turnWeek(): void {
  if (career.week === weekNow()) return;
  Object.assign(career, { week: weekNow(), weekDone: 0, weekCars: [] });
  saveCareer();
}
export const eventNow = (): Event => EVENTS[weekNow() % EVENTS.length] as Event;
export function eventProgress(): number {
  turnWeek();
  return Math.min(eventNow().goal, career.weekDone);
}
export const daysLeft = (): number => 7 - ((dayNow() - FIRST_MONDAY) % 7);

/** Counts a finished race and tells whether it has brought the prize, which then waits as a present. */
export function countWeek(deeds: Deeds, medals: number): boolean {
  if (deeds.own) return false;
  const { counts, goal, prize } = eventNow();
  const before = eventProgress();
  career.weekDone = before + counts(deeds, medals);
  if (deeds.place <= 3 && !career.weekCars.includes(deeds.car)) career.weekCars.push(deeds.car);
  const won = before < goal && career.weekDone >= goal;
  if (won) career.gifts.push({ id: prize, car: deeds.car });
  saveCareer();
  return won;
}
