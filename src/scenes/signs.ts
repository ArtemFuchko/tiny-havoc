import { Vector3 } from 'three';
import { camera, view } from '../core/renderer';
import { ORDER, lots } from '../town/layout';
import { FLOOR } from '../town/town';
import { sightNow } from '../town/view';
import { el } from '../ui/dom';
import { picture, tabToy } from '../ui/thumbs';
import { shopSigns } from './townShops';
import { nuts, townCalls } from './townTab';

// Signs over all garages while the whole town is in sight: whose it is and how many nuts it has. Shops of the square have smaller ones.
const HIGH = 7; // metres over the plot
const signs = new Map<string, HTMLButtonElement>();
let shops: ReturnType<typeof shopSigns> = [];
const point = new Vector3();

export function showSigns(chosen: string, onPick: (car: string) => void, redraw: () => void): void {
  signs.clear();
  for (const car of ORDER) {
    const sign = document.createElement('button');
    sign.className = `sign${car === chosen ? ' active' : ''}${car === chosen && townCalls(car) ? ' waiting' : ''}`;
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

interface Hung { sign: HTMLElement; x: number; y: number; wide: number; high: number }
const RIM = 4; // pixels to the edge of the screen
/** Pixels two signs lie over each other, from above to below. */
const covers = (a: Hung, b: Hung): number => (Math.abs(a.x - b.x) < (a.wide + b.wide) / 2 ? Math.min(a.y, b.y) - Math.max(a.y - a.high, b.y - b.high) : 0);

/** Keeps them over their garages while the camera moves: always whole on the screen, and a shop makes room for the sign of a car. */
export function updateSigns(): void {
  if (!signs.size || sightNow() !== 'town') return;
  const hung: Hung[] = [];
  const hang = (sign: HTMLElement | undefined, x: number, z: number, small = false): void => {
    if (!sign) return;
    point.set(x, FLOOR + HIGH, z).project(camera);
    const [wide, high] = [sign.offsetWidth, sign.offsetHeight];
    const on = { sign, x: ((point.x + 1) / 2) * view.width, y: ((1 - point.y) / 2) * view.height, wide, high };
    // Only what is nearly in sight is kept in it, a garage further away has no sign.
    if (on.y > -high && on.y < high) on.y = Math.max(on.y, high + RIM);
    if (on.y > view.height && on.y < view.height + high) on.y = view.height - RIM;
    if (small) for (const car of hung) {
      const over = covers(on, car);
      if (over > 0) on.y += on.y < car.y ? -over : over;
    }
    else hung.push(on);
    sign.style.transform = `translate(${on.x}px, ${on.y}px) translate(-50%, -100%)`;
  };
  for (const { car, x, z } of lots()) hang(signs.get(car), x - 2, z - 3);
  for (const { sign, x, z } of shops) hang(sign, x, z, true);
}
