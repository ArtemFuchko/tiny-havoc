import { Vector3 } from 'three';
import { camera, view } from '../core/renderer';
import { ORDER, lots } from '../town/layout';
import { FLOOR } from '../town/town';
import { sightNow } from '../town/view';
import { el } from '../ui/dom';
import { picture, tabToy } from '../ui/thumbs';
import { shopSigns } from './townShops';
import { nuts } from './townTab';

// Signs over all garages while the whole town is in sight: whose it is and how many nuts it has. Shops of the square have smaller ones.
const HIGH = 7; // metres over the plot
const signs = new Map<string, HTMLButtonElement>();
let shops: ReturnType<typeof shopSigns> = [];
const point = new Vector3();

export function showSigns(chosen: string, onPick: (car: string) => void, redraw: () => void): void {
  signs.clear();
  for (const car of ORDER) {
    const sign = document.createElement('button');
    sign.className = `sign${car === chosen ? ' active' : ''}`;
    sign.setAttribute('aria-label', car);
    sign.innerHTML = `<b>${car}</b>${nuts(car)}`;
    sign.prepend(picture(tabToy('cars', car)));
    sign.onclick = () => onPick(car);
    signs.set(car, sign);
  }
  shops = shopSigns(redraw);
  el('#signs').replaceChildren(...signs.values(), ...shops.map(({ sign }) => sign));
}
export function hideSigns(): void {
  if (!signs.size) return;
  signs.clear();
  shops = [];
  el('#signs').replaceChildren();
}

/** Keeps them over their garages while the camera moves. */
export function updateSigns(): void {
  if (!signs.size || sightNow() !== 'town') return;
  const hang = (sign: HTMLElement | undefined, x: number, z: number): void => {
    point.set(x, FLOOR + HIGH, z).project(camera);
    if (sign) sign.style.transform = `translate(${((point.x + 1) / 2) * view.width}px, ${((1 - point.y) / 2) * view.height}px) translate(-50%, -100%)`;
  };
  for (const { car, x, z } of lots()) hang(signs.get(car), x - 2, z - 3);
  for (const { sign, x, z } of shops) hang(sign, x, z);
}
