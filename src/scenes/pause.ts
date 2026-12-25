import { engineSound } from '../audio/engine';
import { releaseAll } from '../core/input';
import { state } from '../core/state';
import { platform } from '../platform';
import { el } from '../ui/dom';

// The race stands still while this screen is open.
let paused = false;
export const isPaused = (): boolean => paused;

function show(open: boolean): void {
  paused = open;
  releaseAll(); // a thumb that was still on a button must not go on steering
  el('#pause').classList.toggle('hidden', !open);
  document.body.classList.toggle('paused', open);
}

/** Only a race that the player is driving can be paused. */
function pauseRace(): void {
  if (paused || !state.running || !state.player || state.player.finished) return;
  show(true);
  engineSound(null);
  platform.gameplayStop();
  el('#resume').focus({ preventScroll: true });
}

function resume(): void {
  if (!paused) return;
  show(false);
  platform.gameplayStart();
}

export function bindPause(onRestart: () => void, onMenu: () => void): void {
  const leave = (next: () => void) => (): void => {
    show(false);
    next();
  };
  el('#pause-button').onclick = () => {
    el('#pause-button').blur(); // SPACE must attack, not press this button again
    pauseRace();
  };
  el('#resume').onclick = resume;
  el('#restart').onclick = leave(onRestart);
  el('#leave').onclick = leave(onMenu);
  addEventListener('keydown', (e) => {
    if (e.repeat || (e.code !== 'Escape' && e.code !== 'KeyP')) return;
    if (paused) resume();
    else pauseRace();
  });
  document.addEventListener('visibilitychange', () => document.hidden && pauseRace());
}
