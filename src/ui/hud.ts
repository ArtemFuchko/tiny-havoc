import { state } from '../core/state';
import { el } from './dom';

export function updateHud(): void {
  el('#score').textContent = String(state.score);
  el('#hp').textContent = String(state.hp);
  el('#weapon').textContent = state.weapon;
}
