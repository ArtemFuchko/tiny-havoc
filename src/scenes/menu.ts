import { ownTracks } from '../builder/store';
import { PAINTS, changeLook, coins, lookOf, rememberCar, rememberMap } from '../garage/profile';
import { MAPS, mapReady, openMap } from '../maps/circuit';
import type { TrackPlan } from '../maps/plan';
import { el } from '../ui/dom';
import { carCard, mapCard } from '../ui/infoCard';
import { dress } from '../ui/skins/dress';
import { carThumb, logo, mapThumb, picture, tabToy, trackThumb } from '../ui/thumbs';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { buildPickups } from '../weapons/pickups';
import { dealtCar, dealtMap } from './deal';
import { closeShowroom, showCar } from './showroom';
import { bindShop, shopSpot, stickerOptions, stopTrying, wearing } from './stickerShop';

type Tab = 'maps' | 'cars' | 'paint' | 'stickers';
let tab: Tab = 'cars';
/** The order on the shelf. Saved numbers of cars follow SPECS, so that list keeps its own order. */
const SHELF = ['Military', 'Tank', 'Drifter', 'Nightrider', 'Pirate', 'Rebel', 'Cute', 'Speedster'].map((name) => SPECS.findIndex((s) => s.name === name));
let selected = dealtCar();
let map = dealtMap();
let onBuild: (track: TrackPlan | null) => void = () => undefined;

const spec = (): CarSpec => SPECS[selected] as CarSpec;

/** One card on the shelf of the current tab. */
function option(label: string, active: boolean, paint: string, onPick: () => void, className = ''): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = `option ${className}`;
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', label);
  button.style.setProperty('--paint', paint);
  button.onclick = () => {
    onPick();
    refresh();
  };
  return button;
}

const named = (text: string): HTMLElement => Object.assign(document.createElement('b'), { textContent: text });

/** The way to the desk where tracks are made, the maps of the game and the player's own tracks. */
function mapOptions(): HTMLElement[] {
  const own = ownTracks().map((t) => t.plan);
  const build = option('Build your own track', false, '#f0a52a', () => onBuild(own.includes(map) ? map : null), 'build');
  build.append(picture(tabToy('maps', '')), named('BUILD'));
  return [build, ...[...MAPS, ...own].map((plan) => {
    const button = option(plan.name, plan === map, plan.color, () => {
      map = plan;
      rememberMap(plan.name);
    });
    button.append(picture(own.includes(plan) ? trackThumb(plan) : mapThumb(plan)), named(plan.name));
    return button;
  })];
}

function pickCar(index: number): void {
  selected = index;
  rememberCar(selected);
}

function carOptions(): HTMLElement[] {
  return SHELF.map((i) => {
    const s = SPECS[i] as CarSpec;
    const button = option(s.name, i === selected, lookOf(s.name).paint ?? s.color, () => pickCar(i));
    button.append(picture(carThumb(s.name)), named(s.name));
    return button;
  });
}

function paintOptions(): HTMLElement[] {
  const now = lookOf(spec().name).paint;
  return [undefined, ...PAINTS].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, paint ?? spec().color, () => changeLook(spec().name, { paint }));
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
    start.textContent = 'START RACE';
  });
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
  const [left, right] = [chosen.offsetLeft, chosen.offsetLeft + chosen.offsetWidth];
  if (left < shelf.scrollLeft) shelf.scrollLeft = left - 20;
  else if (right > shelf.scrollLeft + shelf.clientWidth) shelf.scrollLeft = right - shelf.clientWidth + 30;
}

function refresh(): void {
  if (openMap(map)) {
    buildPickups();
    waitForFiles();
  }
  dress(spec().name);
  const lists: Record<Tab, () => HTMLElement[]> = { maps: mapOptions, cars: carOptions, paint: paintOptions, stickers: () => stickerOptions(spec().name, refresh) };
  if (tab !== 'stickers') stopTrying();
  if (tab !== 'stickers') el('#info').innerHTML = tab === 'cars' ? carCard(spec()) : tab === 'maps' ? mapCard(map) : '';
  el('#overlay').dataset.open = tab;
  fillShelf(lists[tab]());
  el('#coins').textContent = String(coins());
  el<HTMLImageElement>('[data-tab=cars] img').src = tabToy('cars', spec().name);
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => b.classList.toggle('active', b.dataset.spot === shopSpot()));
  showCar(spec(), tab === 'stickers' ? shopSpot() : null, wearing(spec().name));
}

/** Chooses a map from outside. The desk may have lost the track that was chosen. */
export function chooseMap(plan: TrackPlan): void {
  map = plan;
  tab = 'maps';
}

export function buildMenu(onStart: (car: number) => void, build: typeof onBuild): void {
  onBuild = build;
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
  el('#start').onclick = () => onStart(selected);
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  refresh();
}

/** The chosen car and its map are there. */
export const menuReady = (): Promise<unknown> => Promise.allSettled([loadCar(spec()), mapReady()]);

export function closeMenu(): void {
  el('#overlay').classList.add('hidden');
  stopTrying();
  closeShowroom();
}

export const selectedCar = (): number => selected;
