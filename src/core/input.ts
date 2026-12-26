import type { DriveInput } from './types';

// SHIFT is not used: five presses in a row open a window of Windows. CTRL and W close the tab.
// Keyboard codes (KeyW, Space...) and on-screen buttons (left, fire...) share one set.
const held = new Set<string>();
const down = (...codes: string[]): number => (codes.some((c) => held.has(c)) ? 1 : 0);
const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

/** Phones have no gas button: the car accelerates by itself until the brake is held. */
export const touchMode = matchMedia('(pointer: coarse)').matches;

export function readDriver(): DriveInput {
  const brake = down('ArrowDown', 'KeyS', 'brake');
  const gas = down('ArrowUp', 'KeyW') || (touchMode && !brake ? 1 : 0);
  return {
    steer: down('ArrowRight', 'KeyD', 'right') - down('ArrowLeft', 'KeyA', 'left'),
    throttle: gas - brake,
  };
}

export const actionHeld = (): boolean => down('Space', 'action') === 1;
export const superHeld = (): boolean => down('KeyQ', 'super') === 1;

/** Forgets every button that is still held. */
export const releaseAll = (): void => held.clear();

export function bindInput(): void {
  addEventListener('keydown', (e) => {
    held.add(e.code);
    if (GAME_KEYS.includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('blur', releaseAll); // no stuck keys after switching tabs
  document.querySelectorAll<HTMLButtonElement>('#controls button').forEach((button) => {
    const key = button.dataset.key ?? '';
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      held.add(key);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => held.delete(key));
    button.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}
