import { el } from '../ui/dom';

export function bindResults(onAgain: () => void, onMenu: () => void): void {
  el('#again').onclick = onAgain;
  el('#menu').onclick = onMenu;
}

export function showResults(place: number, total: number, prize: number): void {
  el('#result-title').textContent = place === 1 ? 'YOU WIN!' : 'RACE FINISHED';
  el('#result-copy').textContent = `You finished ${place} of ${total} and earned ${prize} coins`;
  el('#result').classList.remove('hidden');
}

export function hideResults(): void {
  el('#result').classList.add('hidden');
}
