import { sound } from '../audio/sounds';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { lookOf } from '../garage/profile';
import { el } from '../ui/dom';
import { carThumb, picture } from '../ui/thumbs';

// The table after the finish. It fills up while the other cars are still arriving.
const ENDING = ['th', 'st', 'nd', 'rd'] as const;
let shown = '';
let arrived = new Set<Racer>();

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
  const told = !car.finished ? 'racing' : state.mode === 'hunt' ? `${car.hits} ${car.hits === 1 ? 'hit' : 'hits'}` : state.mode === 'knockout' && place === 1 ? 'the last one' : raceClock(car.time);
  row.append(cell('b', car.finished ? String(place) : ''), picture(carThumb(car.spec.name)), cell('span', car.isPlayer ? `${car.spec.name} (YOU)` : car.spec.name), cell('time', told));
  return row;
}

/** Called in every frame, draws the table again only when something has changed. */
export function updateResults(): void {
  const order = standings();
  const now = order.map((car) => `${car.spec.name}${car.finished}`).join();
  if (now === shown) return;
  const news = arrived.size > 0;
  if (news && state.finishOrder.length > arrived.size) sound('arrive');
  el('#result-table').replaceChildren(...order.map((car, i) => rowOf(car, i + 1, news && car.finished && !arrived.has(car))));
  shown = now;
  arrived = new Set(state.finishOrder);
}

export function showResults(place: number, prize: number, record: boolean): void {
  const alone = state.mode === 'ghost';
  el('#result-title').textContent = alone ? (record ? 'BEST TIME!' : 'FINISH') : place === 1 ? 'YOU WIN!' : `${place}${ENDING[place] ?? 'th'} PLACE`;
  el('#result-coins').textContent = String(prize);
  shown = '';
  arrived = new Set();
  updateResults();
  el('#result').classList.remove('hidden');
}

export function hideResults(): void {
  el('#result').classList.add('hidden');
}
