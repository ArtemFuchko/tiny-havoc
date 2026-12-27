import { screen } from '../core/screen';
import { state } from '../core/state';
import { el } from './dom';
import { iconImage } from './skins/icons';

// What the page lays over the picture for a moment: the flash of a swap, red edges after a hit, the hearts of Cute. Snow, mud, oil and ice are drawn by `core/pane`.
let swapped = false;

export function drawGlass(): void {
  if (screen.swap > 0 !== swapped) el('#flash').classList.toggle('show', screen.swap > 0);
  swapped = screen.swap > 0;
  el('#damage').classList.toggle('show', state.damageFlash > 0);
}

const HEARTS = [[0, 14, 19], [8, 37, 12], [1, 58, 17], [15, 5, 11], [19, 80, 12], [30, -2, 9]] as const; // from the left edge, from the top, size: share of the screen; the same on the right
/** The super of Cute: hearts all around the picture, and the arrows of the buttons change sides. */
export function charm(on: boolean): void {
  const glass = el('#charm');
  if (on && !glass.childElementCount) glass.innerHTML = [0, 1].flatMap((right) => HEARTS.map(([x, y, size], i) => `<i style="${right ? 'right' : 'left'}:${x}%;top:${y}%;width:${size}vh;animation-delay:${-0.17 * (i + right * 2)}s">${iconImage('heart')}</i>`)).join('');
  document.body.classList.toggle('confused', on);
}

export function wipeGlass(): void {
  charm(false);
  drawGlass();
}
