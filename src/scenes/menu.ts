import { cupsOf, league } from '../career/cups';
import { anyUnveiling } from '../career/hall';
import { coins, rememberCar } from '../garage/profile';
import { isHall } from '../hall/room';
import { t, type Text } from '../i18n';
import { LATER, SOON, hurry, inTurn } from '../core/queue';
import { mapReady, openMap } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { ORDER, lots } from '../town/layout';
import { LARGEST } from '../town/places';
import { FLOOR, showTown, townReady, visit } from '../town/town';
import { dragView, isLooking, lookAt, pointed, stopLooking, turnView } from '../town/view';
import { isParade, skipParade } from '../secret/parade';
import { el } from '../ui/dom';
import { bindGestures } from '../ui/gestures';
import { carCard } from '../ui/infoCard';
import { bindShelf } from '../ui/shelf';
import { dress } from '../ui/skins/dress';
import { logo, picture, tabToy } from '../ui/thumbs';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { loadShots } from '../weapons/looks';
import { buildPickups } from '../weapons/pickups';
import { dealtCar, dealtTrack } from './deal';
import { leaveHallTab, openHallTab, stepBack, swipeHall, tapHall } from './hallTab';
import { cupImage, drawLeagueButton } from './league';
import { paintOptions } from './paintShelf';
import { closeShowroom, showCar } from './showroom';
import { hideSigns, showSigns } from './signs';
import { bindShop, fillWardrobe, shopKind, shopSpot, stickerOptions, stopTrying, wearing } from './stickerShop';
import { nudgeThing, onPlot, onShelf } from './townFingers';
import { drawTownName, goWithRace, rideToTown } from './townSwitch';
import { closeShopCard, shopsCall } from './townShops';
import { drawTrack } from './trackButton';
import { leaveTownTab, nuts, openTownTab, townCalls, townOptions } from './townTab';

type Tab = 'home' | 'cars' | 'style' | 'town' | 'hall'; // `town` shows all garages at once, `home` is the yard of one, `style` has paint and stickers
const INSIDE: Partial<Record<Tab, Tab>> = { style: 'cars', home: 'town' }; // `style` has a tab that shows only while CARS is open, a yard is opened by the sign over its garage
let tab: Tab = 'cars';
let selected = dealtCar();
let map = dealtTrack(selected);
const SWIPE = 46; // pixels a finger slides in the hall for the next car
let swiped = 0;

const spec = (): CarSpec => SPECS[selected] as CarSpec;

function pickCar(index: number): void {
  selected = index;
  rememberCar(selected);
}

/** To the next garage along the street, or to the next town while a whole one is in sight. Saved numbers of cars follow SPECS, so that list keeps its own order. */
function ride(step: number): void {
  if (tab === 'town') return void (rideToTown(step) && refresh());
  const at = ORDER.indexOf(spec().name);
  pickNamed(ORDER[(at + step + ORDER.length) % ORDER.length] ?? spec().name);
}
export function pickNamed(name: string): void {
  if (tab === 'town') tab = 'home'; // into its yard
  pickCar(SPECS.findIndex((s) => s.name === name));
  refresh();
}

/** Asks for everything that a race on the chosen track needs. */
function prepareRace(): Promise<unknown> {
  return inTurn(SOON, () => {
    if (openMap(map)) buildPickups();
    return Promise.all([mapReady(), loadAllCars(), loadShots()]);
  });
}
/** Somebody wants to race on this track now. */
export async function fetchTrack(plan: TrackPlan): Promise<void> {
  map = plan;
  const ready = prepareRace();
  hurry(SOON);
  await ready;
}

/** Puts new cards on the shelf, the chosen one is always in sight. The shelf stays where it was while the tab is the same. */
function fillShelf(cards: HTMLElement[]): void {
  const shelf = el('#options');
  const what = tab === 'style' ? shopKind() : tab;
  const kept = shelf.className === what ? shelf.scrollLeft : 0;
  shelf.className = what;
  shelf.replaceChildren(...cards);
  shelf.scrollLeft = kept;
  const chosen = shelf.querySelector<HTMLElement>('.active');
  if (!chosen || what === 'paint') return;
  const [card, box] = [chosen.getBoundingClientRect(), shelf.getBoundingClientRect()];
  if (card.right > box.right) shelf.scrollLeft += card.right - box.right + 30;
  else if (card.left < box.left) shelf.scrollLeft += card.left - box.left - 20;
}

function refresh(): void {
  if (tab !== 'home') leaveTownTab();
  closeShopCard();
  if (tab === 'hall') return refreshHall();
  leaveHallTab();
  showTown(true, spec().name);
  if (tab !== 'cars') hurry(LATER); // now the player sees more than the picture of the beginning
  if (tab === 'home') openTownTab(spec().name);
  else if (tab === 'cars' || tab === 'town') {
    visit(spec().name);
    lookAt(spec().name, tab === 'town' ? 'town' : 'plot', FLOOR);
  } else {
    visit(spec().name, -1, true);
    stopLooking();
  }
  const lists: Record<Exclude<Tab, 'hall'>, () => HTMLElement[]> = { home: () => townOptions(spec().name, refresh), cars: () => [], town: () => [], style: () => (shopKind() === 'paint' ? paintOptions(spec(), refresh) : stickerOptions(spec().name, refresh)) };
  if (tab === 'style') fillWardrobe(spec().name, refresh);
  else {
    stopTrying();
    el('#info').innerHTML = tab === 'cars' ? carCard(spec(), nuts(spec().name), `${cupImage(league())}${cupsOf(spec().name)}`) : '';
  }
  if (tab === 'town') {
    showSigns(spec().name, pickNamed, refresh);
    drawTownName();
  }
  else hideSigns();
  drawFrame(lists[tab]());
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => b.classList.toggle('active', b.dataset.spot === shopSpot()));
  showCar(spec(), tab === 'style' ? shopSpot() : null, wearing(spec().name));
}

/** The hall takes the place of the town. */
function refreshHall(): void {
  stopTrying();
  hideSigns();
  stopLooking();
  closeShowroom();
  showTown(false);
  drawFrame(openHallTab(spec().name, pickNamed, refresh));
}

/** Everything around the picture: the buttons of the chosen car, the shelf, the tabs and what waits behind them. */
function drawFrame(cards: HTMLElement[]): void {
  dress(spec().name);
  Object.assign(el('#overlay').dataset, { open: tab, car: spec().name });
  fillShelf(cards);
  el('#coins').textContent = String(coins());
  drawLeagueButton();
  for (const one of ['cars', 'hall'] as const) el<HTMLImageElement>(`[data-tab=${one}] img`).src = tabToy(one, spec().name);
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab || b.dataset.tab === INSIDE[tab]));
  const calls = townCalls(spec().name);
  el('[data-tab=town]').classList.toggle('waiting', shopsCall() || (calls && tab !== 'town' && tab !== 'home')); // there the sign of the garage says it
  drawTrack(spec().name);
  el('[data-tab=hall]').classList.toggle('waiting', anyUnveiling());
}

export function buildMenu(onStart: () => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => {
    const name = b.dataset.tab as Tab;
    b.append(picture(tabToy(name, spec().name)), Object.assign(document.createElement('span'), { textContent: t((b.dataset.name ?? name.toUpperCase()) as Text) }));
    b.onclick = () => {
      if (name === 'hall' && tab === name && stepBack()) return;
      tab = name;
      refresh();
    };
  });
  el('#logo').append(picture(logo()));
  bindShop(refresh);
  el('#previous').onclick = () => ride(-1);
  el('#next').onclick = () => ride(1);
  const home = (): boolean => tab === 'home';
  bindShelf(el('#options'), { take: (...pull) => home() && onShelf.take(...pull), move: (...at) => home() && onShelf.move(...at), back: () => home() && onShelf.back() });
  bindGestures(el('#game'), () => (isLooking() || isHall()) && !el('#overlay').classList.contains('hidden'), {
    down: (x, y) => {
      swiped = 0;
      if (home()) onPlot.down(x, y);
    },
    move: (x, y, dx, dy) => {
      swiped += dx;
      if (home()) onPlot.move(x, y, dx, dy);
      else if (!isHall()) dragView(dx, dy);
    },
    up: () => {
      const step = isHall() && Math.abs(swiped) > SWIPE ? swipeHall(swiped) : 0;
      if (step) ride(step);
      if (!home()) return;
      onPlot.up();
      refresh();
    },
    tap: (x, y) => (home() ? onPlot.tap() : isHall() ? tapHall(x, y) : isParade() ? skipParade() : tapTown(x, y)),
    cancel: () => home() && onPlot.cancel(),
    view: (dx, dy, closer) => !isHall() && turnView(dx, dy, closer),
  });
  // A mouse wheel moves the shelf sideways.
  el('#options').addEventListener('wheel', (e) => {
    el('#options').scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
  el('#start').onclick = onStart;
}

/** A tap on a garage goes there. */
function tapTown(px: number, py: number): void {
  const { x, z } = pointed(px, py, 1.5);
  const lot = lots().find((l) => x > l.x + LARGEST.left && x < l.x + LARGEST.right && z > l.z + LARGEST.back && z < l.z + LARGEST.front);
  if (!lot) return;
  if (tab === 'cars' && lot.car === spec().name) tab = 'home'; // its own yard
  pickNamed(lot.car);
}

/** The arrow keys move a thing on the plot or ride from garage to garage. */
export function nudgeMenu(x: number, y: number): boolean {
  if (el('#overlay').classList.contains('hidden')) return false;
  if (tab === 'home') return nudgeThing(x, y);
  if ((tab !== 'cars' && tab !== 'town' && tab !== 'hall') || !x) return false;
  ride(x);
  return true;
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  refresh();
}

/** Goes to a place of the menu: the plot of the car that has just raced, or its statue. */
export function openPlace(place: 'home' | 'hall' | 'town'): void {
  tab = place;
  refresh();
}

/** The chosen car and what is around it are there. */
export const menuReady = (): Promise<unknown> => Promise.allSettled([loadCar(spec()), townReady(spec().name)]);
const PATIENCE = 1200; // milliseconds: with a fast network everything is there by then and nothing moves in later
/** The menu can be seen. The files of a race are on their way, whoever is not waiting for them does not notice. */
export async function menuOpens(): Promise<void> {
  await menuReady();
  const race = prepareRace().catch(() => undefined); // PLAY tries again
  await Promise.race([race, new Promise((done) => setTimeout(done, PATIENCE))]);
}

export function closeMenu(): void {
  goWithRace(map);
  el('#overlay').classList.add('hidden');
  stopTrying();
  leaveTownTab();
  leaveHallTab();
  stopLooking();
  showTown(false);
  closeShowroom();
}

export const selectedCar = (): number => selected;
export const selectedMap = (): TrackPlan => map;
export const selectedName = (): string => spec().name;
export const selectedSpec = spec;
