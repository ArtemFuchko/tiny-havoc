import '@fontsource/kanit/latin-400.css';
import '@fontsource/kanit/latin-800.css';
import '@fontsource/kanit/latin-800-italic.css';
import './ui/style.css';
import { isMuted, toggleMute, unlockAudio } from './audio/sounds';
import { bindInput } from './core/input';
import { drawLens } from './core/lens';
import { startLoop } from './core/loop';
import { watchFrameRate } from './core/quality';
import { render, resize } from './core/renderer';
import { state } from './core/state';
import { drawStreaks } from './core/streaks';
import { updateWorld } from './maps/world';
import { buildMenu, closeMenu, openMenu, selectedCar } from './scenes/menu';
import { clearRace, startRace, stopRace, updateRace } from './scenes/race';
import { bindResults } from './scenes/results';
import { updateShowroom } from './scenes/showroom';
import { el } from './ui/dom';
import { needsRotation, watchOrientation } from './ui/orientation';

const play = (car: number): void => {
  unlockAudio();
  closeMenu();
  startRace(car);
};

// Canvas textures use the game font, so it has to be there first.
await Promise.allSettled([document.fonts.load('800 40px Kanit', '?'), document.fonts.load('italic 800 40px Kanit', 'TINY')]);
watchOrientation();
bindInput();
const showMute = (): boolean => document.body.classList.toggle('muted', isMuted());
el('#mute').onclick = () => {
  toggleMute();
  showMute();
  el('#mute').blur(); // SPACE must attack, not press this button again
};
showMute();
resize();
new ResizeObserver(resize).observe(el('#game')); // also when a browser bar slides in or out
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
  updateWorld(dt);
  updateShowroom(dt);
  updateRace(dt, real);
  render();
  drawLens();
  drawStreaks(dt);
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number } }
}
window.__havoc = () => ({ running: state.running, progress: state.player?.progress ?? 0, offset: state.player?.offset ?? 0 });
