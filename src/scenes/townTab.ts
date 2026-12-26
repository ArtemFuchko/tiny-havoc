import { sound } from '../audio/sounds';
import { WORLDS, everythingOpen, medalsIn, type WorldId } from '../career/worlds';
import { coins } from '../garage/profile';
import { MOST, STAGES, build, nextStage, nutsOf, stockOf, thingsOf, waiting } from '../town/plots';
import { THINGS, type Shelf, type Thing } from '../town/things';
import { FLOOR, fetchShelf, party, visit } from '../town/town';
import { lookAt, turnView } from '../town/view';
import { el } from '../ui/dom';
import { named, option } from '../ui/option';
import { iconImage } from '../ui/skins/icons';
import { picture, townThumb } from '../ui/thumbs';
import { offerFor, payButton } from './offer';
import { carryTo, costs, grab, heldFits, heldIndex, heldThing, isNew, leaveHand, moveHeld, putDown, spotUnder, takeAway, takeNew, thingAt, turnHeld } from './townHand';

// The tab where the player builds the garage of the chosen car and puts things around it.
const SHELVES: readonly { id: Shelf; name: string; color: string }[] = [
  { id: 'own', name: '', color: '#ffd23a' }, { id: 'garden', name: 'GARDEN', color: '#6fd13a' }, { id: 'garage', name: 'WORKSHOP', color: '#ff9a3a' }, { id: 'winter', name: 'WINTER', color: '#6fb8ff' }, { id: 'yard', name: 'YARD', color: '#e0632a' },
];
let car = '';
let shelf: Shelf = 'own';
let chosen: 'stage' | null = null;
let word = ''; // what went wrong just now
let draw: () => void = () => undefined; // the whole menu again

export const nuts = (name: string): string => `<span class="nuts">${nutsOf(name).map(({ done }) => iconImage(done ? 'nut' : 'nut_none')).join('')}</span>`;
/** Something can be built or put down right now. */
export const townCalls = (name: string): boolean => waiting(name).length > 0 || (nextStage(name)?.price ?? Infinity) <= coins();

const locked = ({ medals, shelf: from }: Thing): boolean => !!medals && !everythingOpen() && medalsIn(from as WorldId) < medals;

// ---------- the card on the right ----------
function summary(): string {
  const missing = nutsOf(car).filter(({ done }) => !done);
  const list = missing.length ? `<ul class="needs">${missing.slice(0, 3).map(({ text }) => `<li>${iconImage('nut_none')}${text}</li>`).join('')}</ul>` : '<p class="about">All five nuts! Nothing is missing here.</p>';
  const count = thingsOf(car).length;
  const text = count ? `${count} of ${MOST} places are taken. Tap a thing to move it.` : nextStage(car) ? 'An empty plot. Build a garage and put things around it.' : 'The garage stands. Now pull things from the shelf onto the plot.';
  return `<h2 class="card-title">${car} ${nuts(car)}</h2><p class="about">${text}</p>${list}`;
}

function drawCard(): void {
  const info = el('#info');
  const thing = heldThing();
  el('#overlay').classList.toggle('holding', !!thing);
  if (thing) {
    const price = costs();
    const text = word || (heldFits() ? (price ? thing.car ? `Only ${thing.car} has it.` : 'Drag it to its place.' : 'Drag it to its place.') : 'It does not fit here.');
    const pay = (): void => finish();
    if (price) offerFor(info, `<h2 class="card-title">${thing.name}</h2><p class="about">${text}</p>`, price, 'BUY', pay, draw);
    else {
      info.innerHTML = `<h2 class="card-title">${thing.name}</h2><p class="about">${text}</p><div class="offer"></div>`;
      info.lastElementChild?.append(payButton('OK', 'mid', heldFits(), pay));
    }
    const main = info.querySelector<HTMLButtonElement>('.offer .plate');
    main?.classList.add('main');
    if (main && price && price <= coins()) main.disabled = !heldFits();
    const acts = Object.assign(document.createElement('div'), { className: 'hand-acts' });
    acts.append(act('turn', 'TURN', turn), act('away', isNew() ? 'BACK' : 'PUT AWAY', away));
    info.append(acts);
    return;
  }
  const stage = nextStage(car);
  if (chosen === 'stage' && stage) {
    offerFor(info, `<h2 class="card-title">${stage.name}</h2><p class="about">${stage.text}</p>`, stage.price, 'BUILD', erect, draw);
    info.querySelector('.offer .plate')?.classList.add('main');
  } else info.innerHTML = `${summary()}${word ? `<p class="missing">${word}</p>` : ''}`;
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
function erect(): void {
  const stage = build(car);
  if (!stage) return;
  chosen = null;
  sound('buy');
  party({ stage: stage.id });
  setTimeout(() => sound('ready'), 260);
  draw();
}

function take(thing: Thing, at?: { x: number; z: number }): void {
  leaveHand();
  [chosen, word] = [null, ''];
  if (locked(thing)) word = `${thing.name} opens with ${thing.medals} medals of ${WORLDS.find(({ id }) => id === thing.shelf)?.name}, you have ${medalsIn(thing.shelf as WorldId)}.`;
  else if (takeNew(car, thing.id, at) === 'full') word = 'This plot is full.';
  drawCard();
}

// ---------- the shelf ----------
function thingCard(thing: Thing): HTMLElement {
  const [stock, shut] = [stockOf(thing.id), locked(thing)];
  const button = option(thing.name, heldThing() === thing, '#ffe9bd', () => {
    take(thing);
    draw();
  }, `town-thing ${shut ? 'locked' : ''} ${stock ? 'owned' : ''}`);
  button.dataset.thing = thing.id;
  button.append(picture(townThumb(thing.id)));
  button.append(Object.assign(named(''), { className: 'price', innerHTML: shut ? `${iconImage('medal_cup')}${thing.medals}` : stock ? `x${stock}` : String(thing.price) }));
  button.classList.toggle('affordable', !shut && thing.price <= coins());
  return button;
}

function stageCard(): HTMLElement[] {
  const stage = nextStage(car);
  if (!stage) return [];
  const button = option(`Build: ${stage.name}`, chosen === 'stage', '#bfe6ff', () => {
    leaveHand();
    [chosen, word] = [chosen ? null : 'stage', ''];
    draw();
  }, 'town-thing stage');
  button.append(picture(townThumb(`${car.toLowerCase()}_${stage.id}`)), Object.assign(named(String(stage.price)), { className: 'price' }));
  button.append(Object.assign(document.createElement('i'), { className: 'step', textContent: `${STAGES.indexOf(stage) + 1}/${STAGES.length}` }));
  button.classList.toggle('affordable', stage.price <= coins());
  return [button];
}

function chips(): void {
  el('#shelves').replaceChildren(...SHELVES.map(({ id, name, color }) => {
    const button = document.createElement('button');
    button.textContent = name || `ONLY ${car.toUpperCase()}`;
    button.dataset.shelf = id;
    button.style.setProperty('--paint', color);
    button.classList.toggle('active', id === shelf);
    button.onclick = () => {
      shelf = id;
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
    [car, chosen, word] = [name, nextStage(name) && !thingsOf(name).length ? 'stage' : null, ''];
  }
  void fetchShelf(car, THINGS.filter((t) => t.shelf === shelf && !t.car).map(({ id }) => id));
  chips();
  drawCard();
  const waits = waiting(car);
  return [...stageCard(), ...waits.map(thingCard), ...THINGS.filter((t) => t.shelf === shelf && (!t.car || t.car === car) && !waits.includes(t)).map(thingCard)];
}

export function leaveTownTab(): void {
  leaveHand();
  [chosen, word] = [null, ''];
  car = '';
  el('#overlay').classList.remove('holding');
}

// ---------- fingers ----------
let pulling = false;
let last = { x: 0, z: 0 };
/** Fingers on the picture while this tab is open. */
export const onPlot = {
  down(x: number, y: number): void {
    const at = thingAt(car, x, y);
    pulling = at !== undefined;
    last = spotUnder(car, x, y);
    if (at === undefined || at < 0) return;
    leaveHand();
    [chosen, word] = [null, ''];
    grab(car, at);
    drawCard();
  },
  move(x: number, y: number, dx: number, dy: number): void {
    if (!pulling) return turnView(dx, dy);
    const now = spotUnder(car, x, y);
    moveHeld(now.x - last.x, now.z - last.z);
    last = now;
    drawCard();
  },
  /** A tap on the bare ground: what is owned goes down, what is new comes there. */
  tap(): void {
    if (pulling || !heldThing()) return;
    if (costs()) carryTo(last.x, last.z);
    else leaveHand();
    draw();
  },
};
/** Cards can be pulled out of the shelf. */
export const onShelf = {
  take(card: HTMLElement, x: number, y: number): void {
    const thing = THINGS.find(({ id }) => id === card.dataset.thing);
    if (thing) take(thing, spotUnder(car, x, y));
  },
  move(x: number, y: number): void {
    const { x: px, z } = spotUnder(car, x, y);
    carryTo(px, z);
    drawCard();
  },
  back(): void {
    leaveHand();
    drawCard();
  },
};
/** The arrow keys push the thing in the hand, as the camera sees it. */
export function nudgeThing(x: number, y: number): boolean {
  if (!heldThing()) return false;
  if (x || y) {
    moveHeld((x + y) / 2, (y - x) / 2);
    drawCard();
  }
  return true;
}

export function openTownTab(name: string): void {
  visit(name, true, name === car ? heldIndex() : -1);
  lookAt(name, 'work', FLOOR);
}
