import { BUILDING } from '../builder/store';
import { cupsOf, league } from '../career/cups';
import { PAINTS, changeLook, coins, lookOf, rememberCar, rememberMap } from '../garage/profile';
import { mapReady, openMap } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { ORDER, lots } from '../town/layout';
import { frontOf } from '../town/places';
import { landOf } from '../town/plots';
import { FLOOR, showTown, townReady, visit } from '../town/town';
import { isLooking, lookAt, pointed, stopLooking, turnView } from '../town/view';
import { el } from '../ui/dom';
import { bindGestures } from '../ui/gestures';
import { carCard, mapCard } from '../ui/infoCard';
import { named, option } from '../ui/option';
import { bindShelf } from '../ui/shelf';
import { dress } from '../ui/skins/dress';
import { logo, picture, tabToy } from '../ui/thumbs';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { buildPickups } from '../weapons/pickups';
import { dealtCar, dealtMap } from './deal';
import { cupImage, drawLeagueButton } from './league';
import { mapOptions } from './mapShelf';
import { closeShowroom, showCar } from './showroom';
import { hideSigns, showSigns } from './signs';
import { bindShop, shopSpot, stickerOptions, stopTrying, wearing } from './stickerShop';
import { nudgeThing, onPlot, onShelf } from './townFingers';
import { leaveTownTab, nuts, openTownTab, townCalls, townOptions } from './townTab';

type Tab = 'home' | 'maps' | 'cars' | 'paint' | 'stickers';
let tab: Tab = 'cars';
let whole = false; // the whole town is in sight, not one garage
let selected = dealtCar();
let map = dealtMap();
let onBuild: (track: TrackPlan | null) => void = () => undefined;

const spec = (): CarSpec => SPECS[selected] as CarSpec;

const picks = (onPick: () => void) => (): void => {
  onPick();
  refresh();
};
const pickMap = (plan: TrackPlan): void => {
  map = plan;
  rememberMap(plan.name);
  refresh();
};

function pickCar(index: number): void {
  selected = index;
  rememberCar(selected);
}

/** To the next garage along the street. Saved numbers of cars follow SPECS, so that list keeps its own order. */
function ride(step: number): void {
  const at = ORDER.indexOf(spec().name);
  pickNamed(ORDER[(at + step + ORDER.length) % ORDER.length] ?? spec().name);
}
function pickNamed(name: string): void {
  whole = false;
  pickCar(SPECS.findIndex((s) => s.name === name));
  refresh();
}

function paintOptions(): HTMLElement[] {
  const now = lookOf(spec().name).paint;
  return [undefined, ...PAINTS].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, paint ?? spec().color, picks(() => changeLook(spec().name, { paint })));
    if (!paint) button.append(named('FACTORY'));
    return button;
  });
}

/** All eight cars race and the map has its own models, so START waits until everything has arrived. */
function waitForFiles(): void {
  const start = el<HTMLButtonElement>('#start');
  const wanted = map;
  start.disabled = true;
  start.textContent = 'LOADING...';
  void loadCar(spec()).then(() => Promise.all([loadAllCars(), mapReady()])).then(() => {
    if (wanted !== map) return;
    start.disabled = false;
    start.textContent = 'PLAY';
  });
}

/** Gets everything for a race on this track. */
export async function fetchTrack(plan: TrackPlan): Promise<void> {
  map = plan;
  if (openMap(map)) buildPickups();
  await Promise.all([loadCar(spec()), loadAllCars(), mapReady()]);
}

/** Puts new cards on the shelf, the chosen one is always in sight. The shelf stays where it was while the tab is the same. */
function fillShelf(cards: HTMLElement[]): void {
  const shelf = el('#options');
  const kept = shelf.className === tab ? shelf.scrollLeft : 0;
  shelf.className = tab;
  shelf.replaceChildren(...cards);
  shelf.scrollLeft = kept;
  const chosen = shelf.querySelector<HTMLElement>('.active');
  if (!chosen || tab === 'stickers') return;
  const [card, box] = [(chosen.closest('.world') ?? chosen).getBoundingClientRect(), shelf.getBoundingClientRect()];
  const start = shelf.querySelector('.build')?.getBoundingClientRect().right ?? box.left; // BUILD always stays in front
  if (card.right > box.right) shelf.scrollLeft += card.right - box.right + 30;
  else if (card.left < start) shelf.scrollLeft += card.left - start - 20;
}

function refresh(): void {
  if (openMap(map)) {
    buildPickups();
    waitForFiles();
  }
  if (tab !== 'home') leaveTownTab();
  showTown(tab !== 'maps');
  if (tab === 'home') openTownTab(spec().name);
  else if (tab === 'cars') {
    visit(spec().name);
    lookAt(spec().name, whole ? 'town' : 'plot', FLOOR);
  } else {
    if (tab !== 'maps') visit(spec().name, false, -1, true);
    stopLooking();
  }
  dress(spec().name);
  const lists: Record<Tab, () => HTMLElement[]> = { home: () => townOptions(spec().name, refresh), maps: () => mapOptions(map, pickMap, onBuild), cars: () => [], paint: paintOptions, stickers: () => stickerOptions(spec().name, refresh) };
  if (tab !== 'stickers') {
    stopTrying();
    el('#info').innerHTML = tab === 'cars' ? carCard(spec(), nuts(spec().name), `${cupImage(league())}${cupsOf(spec().name)}`) : tab === 'maps' ? mapCard(map) : '';
  }
  Object.assign(el('#overlay').dataset, { open: tab, car: spec().name });
  el('#overlay').classList.toggle('whole', tab === 'cars' && whole);
  if (tab === 'cars' && whole) showSigns(spec().name, pickNamed);
  else hideSigns();
  fillShelf(lists[tab]());
  el('#coins').textContent = String(coins());
  drawLeagueButton();
  el<HTMLImageElement>('[data-tab=cars] img').src = tabToy('cars', spec().name);
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  el('[data-tab=home]').classList.toggle('waiting', townCalls(spec().name));
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => b.classList.toggle('active', b.dataset.spot === shopSpot()));
  showCar(spec(), tab === 'stickers' ? shopSpot() : null, wearing(spec().name));
}

/** Chooses a map from outside. The desk may have lost the track that was chosen. */
export function chooseMap(plan: TrackPlan): void {
  map = plan;
  tab = 'maps';
}

export function buildMenu(onStart: () => void, onOwn: () => void, build: typeof onBuild): void {
  onBuild = build;
  el('[data-tab=maps]').classList.toggle('hidden', !BUILDING);
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => {
    const name = b.dataset.tab as Tab;
    b.append(picture(tabToy(name, spec().name)), Object.assign(document.createElement('span'), { textContent: b.dataset.name ?? name.toUpperCase() }));
    b.onclick = () => {
      tab = name;
      refresh();
    };
  });
  el('#logo').append(picture(logo()));
  bindShop(refresh);
  el('#previous').onclick = () => ride(-1);
  el('#next').onclick = () => ride(1);
  el('#whole').append(picture(tabToy('maps', '')));
  el('#whole').onclick = () => {
    whole = !whole;
    refresh();
  };
  const home = (): boolean => tab === 'home';
  bindShelf(el('#options'), { take: (...pull) => home() && onShelf.take(...pull), move: (...at) => home() && onShelf.move(...at), back: () => home() && onShelf.back() });
  bindGestures(el('#game'), () => isLooking() && !el('#overlay').classList.contains('hidden'), {
    down: (x, y) => home() && onPlot.down(x, y),
    move: (x, y, dx, dy) => (home() ? onPlot.move(x, y, dx, dy) : turnView(dx, dy)),
    up: () => {
      if (!home()) return;
      onPlot.up();
      refresh();
    },
    tap: (x, y) => (home() ? onPlot.tap() : tapTown(x, y)),
    cancel: () => undefined,
    view: (dx, dy, closer) => turnView(dx, dy, closer),
  });
  // A mouse wheel moves the shelf sideways.
  el('#options').addEventListener('wheel', (e) => {
    el('#options').scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
  el('#start').onclick = () => (tab === 'maps' ? onOwn() : onStart());
}

/** A tap on a garage goes there. */
function tapTown(px: number, py: number): void {
  const { x, z } = pointed(px, py, 1.5);
  const lot = lots().find((l) => Math.abs(l.x - x) < 11 && z > l.z - 10 && z < l.z + frontOf(landOf(l.car)) + 2);
  if (lot && (whole || lot.car !== spec().name)) pickNamed(lot.car);
}

/** The arrow keys move a thing on the plot or ride from garage to garage. */
export function nudgeMenu(x: number, y: number): boolean {
  if (el('#overlay').classList.contains('hidden')) return false;
  if (tab === 'home') return nudgeThing(x, y);
  if (tab !== 'cars' || !x) return false;
  ride(x);
  return true;
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  refresh();
}

/** The plot of the car that has just raced. */
export function openGarage(): void {
  tab = 'home';
  refresh();
}

/** The chosen car and its map are there. */
export const menuReady = (): Promise<unknown> => Promise.allSettled([loadCar(spec()), mapReady(), townReady()]);

export function closeMenu(): void {
  el('#overlay').classList.add('hidden');
  stopTrying();
  leaveTownTab();
  stopLooking();
  showTown(false);
  closeShowroom();
}

export const selectedCar = (): number => selected;
export const selectedMap = (): TrackPlan => map;
export const selectedName = (): string => spec().name;
