import { el } from '../ui/dom';
import { SPECS } from '../vehicles/specs';

let selected = 0;
export const selectedCar = (): number => selected;

export function buildMenu(onStart: () => void): void {
  const grid = el('#car-grid');
  SPECS.forEach((spec, i) => {
    const button = document.createElement('button');
    button.className = 'car-choice';
    button.classList.toggle('active', i === selected);
    button.innerHTML = `<span class="swatch" style="--paint:${spec.color}"></span><strong>${spec.name}</strong><small>${spec.kind.toUpperCase()}</small>`;
    button.onclick = () => {
      selected = i;
      grid.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === button));
    };
    grid.appendChild(button);
  });
  el('#start').onclick = onStart;
}

export function toggleMenu(visible: boolean): void {
  el('#overlay').classList.toggle('hidden', !visible);
}
