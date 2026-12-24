import { el } from '../ui/dom';
import { SPECS } from '../vehicles/specs';
import { closeShowroom, showCar } from './showroom';

let selected = 0;

function select(index: number): void {
  selected = index;
  el('#car-grid').querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === index));
  const spec = SPECS[index];
  if (spec) showCar(spec);
}

export function buildMenu(onStart: (car: number) => void): void {
  SPECS.forEach((spec, i) => {
    const button = document.createElement('button');
    button.className = 'car-choice';
    button.style.setProperty('--paint', spec.color);
    button.textContent = spec.name;
    button.onclick = () => select(i);
    el('#car-grid').appendChild(button);
  });
  el('#start').onclick = () => onStart(selected);
}

export function openMenu(): void {
  el('#overlay').classList.remove('hidden');
  select(selected);
}

export function closeMenu(): void {
  el('#overlay').classList.add('hidden');
  closeShowroom();
}

export const selectedCar = (): number => selected;
