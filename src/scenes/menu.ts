import { BUILDING } from '../builder/store';
import { cupsOf, league } from '../career/cups';
import { PAINTS, changeLook, coins, lookOf, rememberCar, rememberMap } from '../garage/profile';
import { homeReady, showHome } from '../home/home';
import { mapReady, openMap } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { el } from '../ui/dom';
import { carCard, mapCard } from '../ui/infoCard';
import { named, option } from '../ui/option';
import { dress } from '../ui/skins/dress';
import { carThumb, logo, picture, tabToy } from '../ui/thumbs';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { buildPickups } from '../weapons/pickups';
import { dealtCar, dealtMap } from './deal';
import { homeCalls, homeOptions, leaveHomeTab } from './homeTab';
import { cupImage, drawLeagueButton } from './league';
import { mapOptions } from './mapShelf';
import { closeShowroom, showCar } from './showroom';
import { bindShop, shopSpot, stickerOptions, stopTrying, wearing } from './stickerShop';

type Tab = 'home' | 'maps' | 'cars' | 'paint' | 'stickers';
let tab: Tab = 'cars';
/** The order on the shelf. Saved numbers of cars follow SPECS, so that list keeps its own order. */
const SHELF = ['Military', 'Tank', 'Drifter', 'Nightrider', 'Pirate', 'Rebel', 'Cute', 'Speedster'].map((name) => SPECS.findIndex((s) => s.name === name));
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

function carOptions(): HTMLElement[] {
  return SHELF.map((i) => {
    const s = SPECS[i] as CarSpec;
    const button = option(s.name, i === selected, lookOf(s.name).paint ?? s.color, picks(() => pickCar(i)));
    const cups = Object.assign(document.createElement('i'), { className: 'cups-of', innerHTML: `${cupImage(league())}${cupsOf(s.name)}` });
    button.append(picture(carThumb(s.name)), named(s.name), cups);
    return button;
  });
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
  showHome(tab !== 'maps');
  dress(spec().name);
  const lists: Record<Tab, () => HTMLElement[]> = { home: () => homeOptions(refresh), maps: () => mapOptions(map, pickMap, onBuild), cars: carOptions, paint: paintOptions, stickers: () => stickerOptions(spec().name, refresh) };
  if (tab !== 'home') leaveHomeTab();
  if (tab !== 'stickers') {
    stopTrying();
    el('#info').innerHTML = tab === 'cars' ? carCard(spec()) : tab === 'maps' ? mapCard(map) : '';
  }
  el('#overlay').dataset.open = tab;
  fillShelf(lists[tab]());
  el('#coins').textContent = String(coins());
  drawLeagueButton();
  el<HTMLImageElement>('[data-tab=cars] img').src = tabToy('cars', spec().name);
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  el('[data-tab=home]').classList.toggle('waiting', homeCalls());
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
    b.append(picture(tabToy(name, spec().name)), Object.assign(document.createElement('span'), { textContent: name.toUpperCase() }));
    b.onclick = () => {
      tab = name;
      refresh();
    };
  });
  el('#logo').append(picture(logo()));
  bindShop(refresh);
  for (const [id, step] of [['#previous', -1], ['#next', 1]] as const) el(id).onclick = () => {
    pickCar(SHELF[(SHELF.indexOf(selected) + step + SHELF.length) % SHELF.length] ?? 0);
    refresh();
  };
  // A mouse wheel moves the shelf sideways.
  el('#options').addEventListener('wheel', (e) => {
    el('#options').scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
  el('#start').onclick = () => (tab === 'maps' ? onOwn() : onStart());
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  refresh();
}

/** The chosen car and its map are there. */
export const menuReady = (): Promise<unknown> => Promise.allSettled([loadCar(spec()), mapReady(), homeReady()]);

export function closeMenu(): void {
  el('#overlay').classList.add('hidden');
  stopTrying();
  leaveHomeTab();
  showHome(false);
  closeShowroom();
}

export const selectedCar = (): number => selected;
export const selectedMap = (): TrackPlan => map;
export const selectedName = (): string => spec().name;
