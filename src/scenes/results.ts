import { sound } from '../audio/sounds';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { lookOf } from '../garage/profile';
import { el } from '../ui/dom';
import { carThumb, picture } from '../ui/thumbs';

// The table after the finish. It fills up while the other cars are still arriving.
const ENDING = ['th', 'st', 'nd', 'rd'] as const;
let shown = '';
let arrived = 0;

export function bindResults(onAgain: () => void, onMenu: () => void): void {
  el('#again').onclick = onAgain;
  el('#menu').onclick = onMenu;
}

/** 83.456 becomes 1:23.46 */
export function raceClock(seconds: number): string {
  const hundredths = Math.round(seconds * 100);
  const rest = hundredths % 6000;
  return `${Math.floor(hundredths / 6000)}:${String(Math.floor(rest / 100)).padStart(2, '0')}.${String(rest % 100).padStart(2, '0')}`;
}

function rowOf(car: Racer, place: number, fresh: boolean): HTMLElement {
  const row = document.createElement('li');
  row.classList.toggle('me', car.isPlayer);
  row.classList.toggle('racing-on', !car.finished);
  row.classList.toggle('fresh', fresh);
  row.style.setProperty('--paint', (car.isPlayer ? lookOf(car.spec.name).paint : undefined) ?? car.spec.color);
  const cell = (tag: string, text: string): HTMLElement => Object.assign(document.createElement(tag), { textContent: text });
  row.append(cell('b', car.finished ? String(place) : ''), picture(carThumb(car.spec.name)), cell('span', car.isPlayer ? `${car.spec.name} (YOU)` : car.spec.name), cell('time', car.finished ? raceClock(car.time) : 'racing'));
  return row;
}

/** Called in every frame, draws the table again only when something has changed. */
export function updateResults(): void {
  const order = standings();
  const now = order.map((car) => `${car.spec.name}${car.finished}`).join();
  if (now === shown) return;
  const done = state.finishOrder.length;
  const news = done > arrived;
  if (news && arrived > 0) sound('arrive');
  el('#result-table').replaceChildren(...order.map((car, i) => rowOf(car, i + 1, news && car.finished && i >= arrived)));
  shown = now;
  arrived = done;
}

export function showResults(place: number, prize: number): void {
  el('#result-title').textContent = place === 1 ? 'YOU WIN!' : `${place}${ENDING[place] ?? 'th'} PLACE`;
  el('#result-coins').textContent = String(prize);
  shown = '';
  arrived = 0;
  updateResults();
  el('#result').classList.remove('hidden');
}

export function hideResults(): void {
  el('#result').classList.add('hidden');
}
