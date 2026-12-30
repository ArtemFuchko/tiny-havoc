import { plan } from '../maps/track';
import { resetThrows, updateThrows } from './hops';
import { resetMonkeys, updateMonkeys } from './monkeys';
import { resetNuts, updateNuts } from './nuts';
import { updateSnake } from './snake';

// All tricks of the jungle, one step of a race further.
export function resetJungle(): void {
  resetThrows();
  resetMonkeys();
  resetNuts();
}

export function updateJungle(dt: number): void {
  if (plan.theme !== 'jungle') return;
  updateThrows();
  updateMonkeys(dt);
  updateNuts(dt);
  updateSnake();
}
