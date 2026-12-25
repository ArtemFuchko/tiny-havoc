import { quality, setQuality } from '../core/quality';
import { PAINTS, buySticker, changeLook, coins, lastCar, lastMap, lookOf, owns, rememberCar, rememberMap, type Spot } from '../garage/profile';
import { STICKERS, stickerImage, type Sticker } from '../garage/stickers';
import { ABILITY_INFO, abilityIcon } from '../ui/abilityInfo';
import { el } from '../ui/dom';
import { pips } from '../ui/tags';
import { loadAllCars, loadCar } from '../vehicles/library';
import { SPECS, type CarSpec } from '../vehicles/specs';
import { MAPS, mapFromAddress, mapReady, openMap } from '../maps/circuit';
import { buildPickups } from '../weapons/pickups';
import { closeShowroom, showCar } from './showroom';

type Tab = 'maps' | 'cars' | 'paint' | 'stickers';
let tab: Tab = 'cars';
let spot: Spot = 'hood';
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

function stickerOption(sticker: Sticker): HTMLElement {
  const { id, name, price } = sticker;
  const look = lookOf(spec().name)[spot];
  const mine = owns(id);
  const button = option(mine ? name : `${name}, ${price} coins`, look === id, () => {
    if (mine || buySticker(id, price)) changeLook(spec().name, { [spot]: id });
  }, 'sticker');
  const image = document.createElement('img');
  image.src = stickerImage(id).toDataURL();
  image.alt = '';
  button.append(image);
  if (!mine) {
    const tag = document.createElement('b');
    tag.textContent = String(price);
    button.append(tag);
    button.disabled = coins() < price;
  }
  return button;
}

function stickerOptions(): HTMLElement[] {
  const look = lookOf(spec().name)[spot];
  const none = option('No sticker', !look, () => changeLook(spec().name, { [spot]: null }), 'sticker');
  none.textContent = 'NONE';
  return [none, ...STICKERS.map(stickerOption)];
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
  const lists: Record<Tab, () => HTMLElement[]> = { maps: mapOptions, cars: carOptions, paint: paintOptions, stickers: stickerOptions };
  el('#options').className = tab;
  el('#options').replaceChildren(...lists[tab]());
  el('#stats').innerHTML = tab === 'cars' ? statsCard(spec()) : '';
  el('#coins').textContent = String(coins());
  el('#spots').classList.toggle('hidden', tab !== 'stickers');
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => b.classList.toggle('active', b.dataset.spot === spot));
  showCar(spec(), tab === 'stickers' ? spot : null);
}

export function buildMenu(onStart: (car: number) => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => (b.onclick = () => {
    tab = b.dataset.tab as Tab;
    refresh();
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => (b.onclick = () => {
    spot = b.dataset.spot as Spot;
    refresh();
  }));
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
  closeShowroom();
}

export const selectedCar = (): number => selected;
