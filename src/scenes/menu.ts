import { el } from '../ui/dom';

/** Title / results card over the canvas. */
export function showMenu(onStart: () => void): void {
  el('#overlay').style.display = 'grid';
  el('#start').onclick = onStart;
}

export function hideMenu(): void {
  el('#overlay').style.display = 'none';
}
