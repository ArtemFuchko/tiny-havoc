import { quality, setQuality } from '../core/quality';
import { PAINTS, changeLook, coins, lastCar, lastMap, lookOf, rememberCar, rememberMap } from '../garage/profile';
import { ABILITY_INFO, abilityIcon } from '../ui/abilityInfo';
import { el } from '../ui/dom';
import { pips } from '../ui/tags';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { MAPS, mapFromAddress, mapReady, openMap } from '../maps/circuit';
import { buildPickups } from '../weapons/pickups';
import { closeShowroom, showCar } from './showroom';
import { bindShop, shopSpot, stickerOptions, stopTrying, wearing } from './stickerShop';

type Tab = 'maps' | 'cars' | 'paint' | 'stickers';
let tab: Tab = 'cars';
let selected = SPECS[lastCar()] ? lastCar() : 0;

let map = mapFromAddress() ?? MAPS.find(({ name }) => name === lastMap()) ?? MAPS[0]!;

const spec = (): CarSpec => SPECS[selected] as CarSpec;

/** One choice in the current tab. */
function option(label: string, active: boolean, onPick: () => void, className = ''): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = `option ${className}`;
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', label);
  button.onclick = () => {
    onPick();
    refresh();
  };
  return button;
}

function mapOptions(): HTMLElement[] {
  return MAPS.map((plan) => {
    const button = option(plan.name, plan === map, () => {
      map = plan;
      rememberMap(plan.name);
    });
    button.style.setProperty('--paint', plan.color);
    button.textContent = plan.name;
    return button;
  });
}

function carOptions(): HTMLElement[] {
  return SPECS.map((s, i) => {
    const button = option(s.name, i === selected, () => {
      selected = i;
      rememberCar(i);
    });
    button.style.setProperty('--paint', lookOf(s.name).paint ?? s.color);
    button.textContent = s.name;
    return button;
  });
}

function paintOptions(): HTMLElement[] {
  const now = lookOf(spec().name).paint;
  return [undefined, ...PAINTS].map((paint) => {
    const button = option(paint ?? 'Factory colour', paint === now, () => changeLook(spec().name, { paint }), 'swatch');
    button.style.setProperty('--paint', paint ?? spec().color);
    if (!paint) button.textContent = 'FACTORY';
    return button;
  });
}

/** Speed, armor and both buttons of the chosen car. */
function statsCard({ speed, armor, action, super: ultimate }: CarSpec): string {
  const row = (kind: string, id: typeof action | typeof ultimate): string =>
    `<div class="stat-row ${kind}">${abilityIcon(id)}<p><b>${ABILITY_INFO[id].title}.</b> ${ABILITY_INFO[id].hint}</p></div>`;
  return `<div class="stat-row">SPEED ${speed} <span>ARMOR</span> <span class="pips">${pips(armor, 4)}</span></div>${row('', action)}${row('super', ultimate)}`;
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

function refresh(): void {
  if (openMap(map)) {
    buildPickups();
    waitForFiles();
  }
  const lists: Record<Tab, () => HTMLElement[]> = { maps: mapOptions, cars: carOptions, paint: paintOptions, stickers: () => stickerOptions(spec().name, refresh) };
  if (tab !== 'stickers') stopTrying();
  el('#stats').innerHTML = tab === 'cars' ? statsCard(spec()) : '';
  el('#options').className = tab;
  el('#options').replaceChildren(...lists[tab]());
  el('#coins').textContent = String(coins());
  for (const id of ['#spots', '#packs']) el(id).classList.toggle('hidden', tab !== 'stickers');
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => b.classList.toggle('active', b.dataset.spot === shopSpot()));
  showCar(spec(), tab === 'stickers' ? shopSpot() : null, wearing(spec().name));
}

export function buildMenu(onStart: (car: number) => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => (b.onclick = () => {
    tab = b.dataset.tab as Tab;
    refresh();
  }));
  bindShop(refresh);
  el('[data-tab=maps]').hidden = MAPS.length < 2; // nothing to choose yet
  el('#start').onclick = () => onStart(selected);
  const showQuality = (): void => {
    el('#quality').innerHTML = `<small>GRAPHICS</small>${quality().toUpperCase()}`;
  };
  el('#quality').onclick = () => {
    setQuality(quality() === 'auto' ? 'high' : 'auto');
    showQuality();
  };
  showQuality();
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  refresh();
}

export function closeMenu(): void {
  el('#overlay').classList.add('hidden');
  stopTrying();
  closeShowroom();
}

export const selectedCar = (): number => selected;
