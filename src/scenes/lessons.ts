import { SKILLS, USUAL, type Skill } from '../ai/skill';
import { league } from '../career/cups';
import { isBeginner, lessonOver } from '../career/gifts';
import { touchMode } from '../core/input';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t, type Text } from '../i18n';
import { duelNow } from '../modes/duel';
import { el } from '../ui/dom';

// The first race of a new player: one short line at a time. Each is told as soon as it is of use, whatever has been told before.
interface Lesson { text: readonly [touch: Text, keys?: Text]; button?: string; done: (car: Racer) => boolean; when?: (car: Racer) => boolean }
let steered = 0;
let shots = 0; // charges that were there in the last frame
let shot = false;

const LESSONS: readonly Lesson[] = [
  { text: ['The gas is automatic. Steer with the arrows'], button: 'arrow', done: () => steered > 1.2 || state.elapsed > 8 },
  { text: ['Your super is ready. Tap the button on the left!', 'Your super is ready. Press Q!'], button: 'super', when: (car) => car.superMeter >= 1, done: () => state.deeds.supers > 0 },
  { text: ['Tap the button on the right to attack', 'Press SPACE to attack'], button: 'action', when: (car) => car.charges > 0, done: () => shot },
  { text: ['Drive through a crate'], when: (car) => car.charges === 0, done: () => state.deeds.crates > 0 },
];
let open: Lesson[] | null = null; // what has not been learned yet, nothing in a usual race

/** Rivals of the race that teaches. */
const GENTLE: Skill = { speed: 0.88, notices: 0.35, reaction: 0.8, chase: 0.95, cuts: 0, company: true, waits: 0.72 };
/** How good the rivals of the next race are. */
export const rivalsNow = (): Skill => (isBeginner() ? GENTLE : SKILLS[league()] ?? USUAL);
/** Whether this race teaches. The super is nearly full then. */
export const isLesson = (): boolean => open !== null;

export function startLessons(car: Racer): void {
  open = !isBeginner() ? null : duelNow() ? LESSONS.slice(0, 1) : [...LESSONS]; // no weapons in a duel, the race that teaches comes later
  [steered, shots, shot] = [0, car.charges, false];
  if (open) car.superMeter = 0.75;
}

function say(lesson: Lesson | undefined): void {
  const line = el('#lesson');
  line.classList.toggle('hidden', !lesson);
  if (lesson) line.textContent = t((touchMode ? undefined : lesson.text[1]) ?? lesson.text[0]);
  document.body.dataset.lesson = lesson?.button ?? '';
}

export function updateLessons(car: Racer, dt: number): void {
  if (!open) return;
  steered += Math.abs(car.steer) > 0.25 ? dt : 0;
  shot ||= car.charges < shots;
  shots = car.charges;
  open = open.filter((lesson) => !lesson.done(car));
  // The first one is there while the numbers count down, everything else waits until it has been understood.
  say(open[0] === LESSONS[0] ? LESSONS[0] : state.countdown <= 0 ? open.find((lesson) => lesson.when?.(car)) : undefined);
}
export function endLessons(): void {
  if (open && !duelNow()) lessonOver();
  open = null;
  say(undefined);
}
