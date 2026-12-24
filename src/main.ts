import '@fontsource/kanit/latin-400.css';
import '@fontsource/kanit/latin-800.css';
import '@fontsource/kanit/latin-800-italic.css';
import './ui/style.css';
import { bindInput } from './core/input';
import { startLoop } from './core/loop';
import { watchFrameRate } from './core/quality';
import { render, resize } from './core/renderer';
import { state } from './core/state';
import { buildCircuit } from './maps/circuit';
import { buildMenu, closeMenu, openMenu, selectedCar } from './scenes/menu';
import { clearRace, startRace, stopRace, updateRace } from './scenes/race';
import { bindResults } from './scenes/results';
import { updateShowroom } from './scenes/showroom';
import { needsRotation, watchOrientation } from './ui/orientation';
import { buildPickups } from './weapons/pickups';

const play = (car: number): void => {
  closeMenu();
  startRace(car);
};

// Canvas textures use the game font, so it has to be there first.
await Promise.allSettled([document.fonts.load('800 40px Kanit', '?'), document.fonts.load('italic 800 40px Kanit', 'TINY')]);
watchOrientation();
buildCircuit();
buildPickups();
bindInput();
addEventListener('resize', resize);
resize();
buildMenu(play);
bindResults(() => play(selectedCar()), () => {
  stopRace();
  clearRace();
  openMenu();
});
openMenu();
startLoop((dt, real) => {
  if (needsRotation()) return;
  watchFrameRate(real);
  updateShowroom(dt);
  updateRace(dt, real);
  render();
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number } }
}
window.__havoc = () => ({ running: state.running, progress: state.player?.progress ?? 0, offset: state.player?.offset ?? 0 });
