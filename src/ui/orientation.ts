import { touchMode } from '../core/input';

const portrait = matchMedia('(orientation: portrait)');

/** Phones must be held sideways. While they are not, the game is paused and CSS shows the "rotate" screen. */
export const needsRotation = (): boolean => touchMode && portrait.matches;

export function watchOrientation(): void {
  const apply = (): void => {
    document.body.classList.toggle('needs-rotation', needsRotation());
  };
  portrait.addEventListener('change', apply);
  apply();
}
