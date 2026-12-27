import { SKILLS, USUAL, type Skill } from '../ai/skill';
import { league } from '../career/cups';
import { isBeginner, lessonOver } from '../career/gifts';
import { touchMode } from '../core/input';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t, type Text } from '../i18n';
import { el } from '../ui/dom';

// The first race of a new player: one short line at a time, the next one comes when the player has done it.
interface Lesson { text: readonly [touch: Text, keys: Text]; button?: string; done: (car: Racer) => boolean; when?: (car: Racer) => boolean }
let steered = 0;
let shots = 0; // charges that were there in the last frame
let shot = false;

const LESSONS: readonly Lesson[] = [
  { text: ['The gas is automatic. Steer with the arrows', 'Hold UP to drive, steer with LEFT and RIGHT'], button: 'arrow', done: () => steered > 1.2 },
  { text: ['Drive through a crate', 'Drive through a crate'], when: () => state.deeds.crates === 0, done: () => state.deeds.crates > 0 },
  { text: ['Tap the button on the right to attack', 'Press SPACE to attack'], button: 'action', when: (car) => car.charges > 0, done: () => shot },
  { text: ['Your super is ready. Tap the button on the left!', 'Your super is ready. Press Q!'], button: 'super', when: (car) => car.superMeter >= 1, done: () => state.deeds.supers > 0 },
];
let at = -1;

/** Rivals of the race that teaches. */
const GENTLE: Skill = { speed: 0.9, notices: 0.35, reaction: 0.8, chase: 0.9, cuts: 0 };
/** How good the rivals of the next race are. */
export const rivalsNow = (): Skill => (isBeginner() ? GENTLE : SKILLS[league()] ?? USUAL);
/** Whether this race teaches. The super is nearly full then. */
export const isLesson = (): boolean => at >= 0;

export function startLessons(car: Racer): void {
  at = isBeginner() ? 0 : -1;
  [steered, shots, shot] = [0, car.charges, false];
  if (at < 0) return;
  car.superMeter = 0.75;
}

function say(lesson: Lesson | undefined): void {
  const line = el('#lesson');
  line.classList.toggle('hidden', !lesson);
  if (lesson) line.textContent = t(lesson.text[touchMode ? 0 : 1]);
  document.body.dataset.lesson = lesson?.button ?? '';
}

export function updateLessons(car: Racer, dt: number): void {
  if (at < 0) return;
  steered += Math.abs(car.steer) > 0.25 ? dt : 0;
  shot ||= car.charges < shots;
  shots = car.charges;
  if (LESSONS[at]?.done(car)) at++;
  const lesson = LESSONS[at];
  say(state.countdown <= 0 && lesson && (lesson.when?.(car) ?? true) ? lesson : undefined);
}
export function endLessons(): void {
  if (at >= 0) lessonOver();
  at = -1;
  say(undefined);
}
