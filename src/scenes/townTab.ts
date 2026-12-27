import { sound } from '../audio/sounds';
import { WORLDS, everythingOpen, medalsIn, type WorldId } from '../career/worlds';
import { coins } from '../garage/profile';
import { t, type Text } from '../i18n';
import { FENCES, HITS, LANDS, MOST, STAGES, TOP_PRICE, build, buyTop, fenceStars, hasTop, hitsOf, landOf, nextFence, nextStep, nutsOf, stageOf, stockOf, switchTop, thingsOf, topOpen, topStands, waiting, type Step } from '../town/plots';
import { THINGS, type Shelf, type Thing } from '../town/things';
import { topOf } from '../town/tops';
import { FLOOR, fetchShelf, party, visit } from '../town/town';
import { lookAt } from '../town/view';
import { el } from '../ui/dom';
import { named, option } from '../ui/option';
import { iconImage } from '../ui/skins/icons';
import { picture, townThumb } from '../ui/thumbs';
import { offerFor, payButton } from './offer';
import { brushCards, drawBrushCard, dropBrush, hasBrushInHand } from './townBrush';
import { costs, heldFits, heldIndex, heldThing, isNew, leaveHand, putDown, takeAway, takeNew, turnHeld } from './townHand';

// The tab where the player builds the garage of the chosen car and puts things around it: its card and its shelf. What fingers do is in `townFingers`.
const SHELVES: readonly { id: Shelf | 'draw'; name: Text | null; color: string }[] = [
  { id: 'own', name: null, color: '#ffd23a' }, { id: 'draw', name: 'DRAW', color: '#ff7ab8' }, { id: 'garden', name: 'GARDEN', color: '#6fd13a' }, { id: 'garage', name: 'WORKSHOP', color: '#ff9a3a' }, { id: 'winter', name: 'WINTER', color: '#6fb8ff' }, { id: 'yard', name: 'YARD', color: '#e0632a' },
];
let car = '';
let shelf: Shelf | 'draw' = 'own';
let chosen: 'step' | 'fence' | 'top' | null = null;
let word = ''; // what went wrong just now
let draw: () => void = () => undefined; // the whole menu again

export const nuts = (name: string): string => `<span class="nuts">${nutsOf(name).map(({ done }) => iconImage(done ? 'nut' : 'nut_none')).join('')}</span>`;
/** Something can be built or put down right now. */
export const townCalls = (name: string): boolean => waiting(name).length > 0 || Math.min(nextStep(name)?.price ?? Infinity, nextFence(name)?.price ?? Infinity, topForSale(name) ? TOP_PRICE : Infinity) <= coins();
const topForSale = (name: string): boolean => topOpen(name) && !hasTop(name) && stageOf(name) === STAGES.length;

export const carNow = (): string => car;
export const drawTab = (): void => draw();
/** The card shows the plot again, not something that can be built. */
export const putAside = (): void => {
  [chosen, word] = [null, ''];
  dropBrush();
};

const locked = ({ medals, shelf: from }: Thing): boolean => !!medals && !everythingOpen() && medalsIn(from as WorldId) < medals;

// ---------- the card on the right ----------
function summary(): string {
  const missing = nutsOf(car).filter(({ done }) => !done);
  const list = missing.length ? `<ul class="needs">${missing.slice(0, 3).map(({ text }) => `<li>${iconImage('nut_none')}${text}</li>`).join('')}</ul>` : `<p class="about">${t('All five nuts! Nothing is missing here.')}</p>`;
  const count = thingsOf(car).length;
  const text = count ? t('{n} of {all} places are taken. Tap a thing to move it.', { n: count, all: MOST }) : stageOf(car) < STAGES.length ? t('An empty plot. Build a garage and put things around it.') : t('The garage stands. Now pull things from the shelf onto the plot.');
  return `<h2 class="card-title">${car} ${nuts(car)}</h2><p class="about">${text}</p>${list}`;
}

/** What may be special about the place of a thing. */
const hint = ({ rule, car: only }: Thing): string => rule.drive ? t('Drag it, also over the way of the car.') : rule.post ? t('Drag it, also into the line of the fence.') : only ? t('Only {car} has it.', { car: only }) : t('Drag it to its place.');

/** The weapon for the roof: how many hits are missing, then its price, then a switch. */
function topCard(info: HTMLElement): void {
  const { name } = topOf(car);
  const head = (text: string): string => `<h2 class="card-title">${t(name)}</h2><p class="about">${text}</p>`;
  const roof = stageOf(car) === STAGES.length;
  if (!topOpen(car)) {
    info.innerHTML = `${head(t('Hit rivals {all} times with {car}, then you can buy it: {n} of {all}.', { all: HITS, car, n: hitsOf(car) }))}<div class="hits-way"><i style="width:${(hitsOf(car) / HITS) * 100}%"></i></div>`;
  } else if (!roof) info.innerHTML = head(t('Your hits have opened it. Now it needs a roof to stand on.'));
  else if (!hasTop(car)) {
    offerFor(info, head(t('Your hits have opened it. Put it on your roof!')), TOP_PRICE, t('BUY'), () => {
      if (!buyTop(car)) return;
      sound('buy');
      party({ step: 'top' });
      draw();
    }, draw);
    info.querySelector('.offer .plate')?.classList.add('main');
  } else {
    info.innerHTML = `${head(t(topStands(car) ? 'It stands on your roof.' : 'It waits in the garage.'))}<div class="offer"></div>`;
    info.lastElementChild?.append(payButton(t(topStands(car) ? 'TAKE DOWN' : 'PUT UP'), 'mid', true, () => {
      switchTop(car);
      sound('put');
      draw();
    }));
  }
}

export function drawCard(): void {
  const info = el('#info');
  const thing = heldThing();
  el('#overlay').classList.toggle('holding', !!thing);
  if (thing) {
    const price = costs();
    const text = word || (heldFits() ? hint(thing) : t(landOf(car) < LANDS.length ? 'There is no room for it. More land helps.' : 'There is no room for it.'));
    const pay = (): void => finish();
    if (price) offerFor(info, `<h2 class="card-title">${t(thing.name)}</h2><p class="about">${text}</p>`, price, t('BUY'), pay, draw);
    else {
      info.innerHTML = `<h2 class="card-title">${t(thing.name)}</h2><p class="about">${text}</p><div class="offer"></div>`;
      info.lastElementChild?.append(payButton('OK', 'mid', heldFits(), pay));
    }
    const main = info.querySelector<HTMLButtonElement>('.offer .plate');
    main?.classList.add('main');
    if (main && price && price <= coins()) main.disabled = !heldFits();
    const acts = Object.assign(document.createElement('div'), { className: 'hand-acts' });
    acts.append(act('turn', t('TURN'), turn), act('away', t(isNew() ? 'BACK' : 'PUT AWAY'), away));
    info.append(acts);
    return;
  }
  if (hasBrushInHand()) return drawBrushCard(info, car, draw);
  const step = stepNow();
  if (step) {
    offerFor(info, `<h2 class="card-title">${t(step.name)}</h2><p class="about">${t(step.text, { n: step.metres ?? 0 })}</p>`, step.price, t(LANDS.includes(step) ? 'BUY' : 'BUILD'), () => erect(step), draw);
    info.querySelector('.offer .plate')?.classList.add('main');
  } else if (chosen === 'top') topCard(info);
  else info.innerHTML = `${summary()}${word ? `<p class="missing">${word}</p>` : ''}`;
}

function act(id: string, text: string, go: () => void): HTMLButtonElement {
  const button = payButton(text, 'short', true, go);
  button.dataset.act = id;
  return button;
}

// ---------- what the buttons do ----------
function finish(): void {
  const price = costs();
  if (!putDown()) return drawCard();
  sound(price ? 'buy' : 'put');
  draw();
}
function turn(): void {
  turnHeld();
  drawCard();
}
function away(): void {
  takeAway();
  sound('put');
  draw();
}
function erect(step: Step): void {
  if (!build(car, step)) return;
  chosen = null;
  sound('buy');
  party({ step: step.id });
  setTimeout(() => sound('ready'), 260);
  draw();
}

export function takeThing(thing: Thing, at?: { x: number; z: number }): void {
  leaveHand();
  putAside();
  if (locked(thing)) word = t('{thing} opens with {all} medals of {world}, you have {n}.', { thing: t(thing.name), all: thing.medals ?? 0, world: t(WORLDS.find(({ id }) => id === thing.shelf)?.name ?? 'Winter'), n: medalsIn(thing.shelf as WorldId) });
  else if (takeNew(car, thing.id, at) === 'full') word = t('This plot is full.');
  drawCard();
}

// ---------- the shelf ----------
function thingCard(thing: Thing): HTMLElement {
  const [stock, shut] = [stockOf(thing.id), locked(thing)];
  const button = option(t(thing.name), heldThing() === thing, '#ffe9bd', () => {
    takeThing(thing);
    draw();
  }, `town-thing ${shut ? 'locked' : ''} ${stock ? 'owned' : ''}`);
  button.dataset.thing = thing.id;
  button.append(picture(townThumb(thing.id)));
  button.append(Object.assign(named(''), { className: 'price', innerHTML: shut ? `${iconImage('medal_cup')}${thing.medals}` : stock ? `x${stock}` : String(thing.price) }));
  button.classList.toggle('affordable', !shut && thing.price <= coins());
  return button;
}

/** What the open card offers to build. */
const stepNow = (): Step | undefined => (chosen === 'step' ? nextStep(car) : chosen === 'fence' ? nextFence(car) : undefined);

/** Next to build: a part of the garage or more land, and a better fence. */
function stepCard(what: 'step' | 'fence'): HTMLElement[] {
  const step = what === 'step' ? nextStep(car) : nextFence(car);
  if (!step) return [];
  const button = option(`${t('BUILD')}: ${t(step.name)}`, chosen === what, '#bfe6ff', () => {
    leaveHand();
    dropBrush();
    [chosen, word] = [chosen === what ? null : what, ''];
    draw();
  }, `town-thing stage ${what}`);
  const list = [STAGES, LANDS, FENCES].find((steps) => steps.includes(step)) ?? STAGES;
  const toy = document.createElement('span');
  toy.innerHTML = iconImage('land');
  const name = car.toLowerCase();
  button.append(list === LANDS ? toy.firstElementChild as HTMLElement : picture(townThumb(list === STAGES ? `${name}_${step.id}` : `${step.id === 'fence1' ? 'f' : 'g'}_${name}`)), Object.assign(named(String(step.price)), { className: 'price' }));
  button.append(Object.assign(document.createElement('i'), { className: 'step', textContent: `${list.indexOf(step) + 1}/${list.length}` }));
  button.classList.toggle('affordable', step.price <= coins());
  return [button];
}

/** The weapon of the car for the roof, first among its own things. */
function topOption(): HTMLElement {
  const { id, name } = topOf(car);
  const button = option(t(name), chosen === 'top', '#ffd98a', () => {
    leaveHand();
    dropBrush();
    [chosen, word] = [chosen === 'top' ? null : 'top', ''];
    draw();
  }, `town-thing top ${hasTop(car) ? 'owned' : topOpen(car) ? '' : 'locked'}`);
  button.append(picture(townThumb(id)), Object.assign(named(''), { className: 'price', innerHTML: hasTop(car) ? t('ROOF') : topOpen(car) ? String(TOP_PRICE) : `${iconImage('medal_target')}${hitsOf(car)}/${HITS}` }));
  button.classList.toggle('affordable', topForSale(car) && TOP_PRICE <= coins());
  return button;
}

function chips(): void {
  el('#shelves').replaceChildren(...SHELVES.map(({ id, name, color }) => {
    const button = document.createElement('button');
    button.textContent = name ? t(name) : t('ONLY {car}', { car: car.toUpperCase() });
    button.dataset.shelf = id;
    button.style.setProperty('--paint', color);
    button.classList.toggle('active', id === shelf);
    button.onclick = () => {
      shelf = id;
      dropBrush();
      draw();
    };
    return button;
  }));
}

/** Draws the tab for a car and returns its cards. */
export function townOptions(name: string, refresh: () => void): HTMLElement[] {
  draw = refresh;
  if (name !== car) {
    leaveHand();
    [car, chosen, word] = [name, stageOf(name) < STAGES.length && !thingsOf(name).length ? 'step' : null, ''];
    const stars = fenceStars();
    if (stars) word = t('Fences have levels now. {n} stars came back for the old pieces.', { n: stars });
  }
  void fetchShelf(car, THINGS.filter((one) => one.shelf === shelf && !one.car).map(({ id }) => id));
  chips();
  drawCard();
  const waits = waiting(car);
  if (shelf === 'draw') return brushCards(() => {
    leaveHand();
    putAside();
  }, refresh);
  return [...stepCard('step'), ...stepCard('fence'), ...waits.map(thingCard), ...(shelf === 'own' ? [topOption()] : []), ...THINGS.filter((one) => one.shelf === shelf && (!one.car || one.car === car) && !waits.includes(one)).map(thingCard)];
}

export function leaveTownTab(): void {
  leaveHand();
  putAside();
  car = '';
  el('#overlay').classList.remove('holding', 'drawing', 'stroking');
}

export function openTownTab(name: string): void {
  const up = chosen === 'top' && name === car && topStands(name); // then the roof stays on
  visit(name, !up, name === car ? heldIndex() : -1);
  el('#overlay').classList.toggle('drawing', hasBrushInHand());
  lookAt(name, up ? 'roof' : hasBrushInHand() ? 'draw' : 'work', FLOOR);
}
