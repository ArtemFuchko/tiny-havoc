import { sound } from '../audio/sounds';
import type { Step } from '../career/onward';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { lookOf } from '../garage/profile';
import { language, t } from '../i18n';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { carThumb, picture } from '../ui/thumbs';

// The table after the finish. It fills up while the other cars are still arriving.
const ENDING = ['th', 'st', 'nd', 'rd'] as const;
let shown = '';
let arrived = new Set<Racer>();

let step: Step | undefined;
let quiet = 0;

/** NEXT carries the toy of the mode it leads to, or a padlock as long as no medal has opened it. */
function drawNext(): void {
  const button = el('#onward');
  clearTimeout(quiet);
  button.classList.toggle('hidden', !step);
  button.classList.toggle('locked', !step?.open);
  button.innerHTML = step ? `${step.open ? iconImage(`mode_${step.mode}`) : '<i class="lock"></i>'}<span>${t('NEXT')}</span>` : '';
}

/** `onNext` is only called for a step that is open. */
export function bindResults(onNext: (step: Step) => void, onAgain: () => void, onMenu: () => void): void {
  el('#onward').onclick = () => {
    if (step?.open) return onNext(step);
    el('#onward').textContent = t('WIN A MEDAL');
    clearTimeout(quiet);
    quiet = window.setTimeout(drawNext, 1600);
  };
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
  const told = !car.finished ? t('racing') : state.mode === 'hunt' ? t('{n} hit|{n} hits', { n: car.hits }) : state.mode === 'knockout' && place === 1 ? t('the last one') : raceClock(car.time);
  row.append(cell('b', car.finished ? String(place) : ''), picture(carThumb(car.spec.name)), cell('span', car.isPlayer ? `${car.spec.name} (${t('YOU')})` : car.spec.name), cell('time', told));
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

export function showResults(place: number, prize: number, record: boolean, next?: Step): void {
  const alone = state.mode === 'ghost';
  el('#result-title').textContent = alone ? t(record ? 'NEW RECORD!' : 'FINISH') : place === 1 ? t('YOU WIN!') : t('PLACE {nth}', { nth: language() === 'en' ? `${place}${ENDING[place] ?? 'th'}` : place });
  el('#result-coins').textContent = String(prize);
  shown = '';
  arrived = new Set();
  updateResults();
  step = next;
  drawNext();
  el('#result').classList.remove('hidden');
}

export function hideResults(): void {
  el('#result').classList.add('hidden');
}
