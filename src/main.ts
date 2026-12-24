import './ui/style.css';
import { menuView } from './core/camera';
import { bindInput } from './core/input';
import { startLoop } from './core/loop';
import { render, resize } from './core/renderer';
import { state } from './core/state';
import { buildCircuit } from './maps/circuit';
import { buildMenu, selectedCar, toggleMenu } from './scenes/menu';
import { startRace, stopRace, updateRace } from './scenes/race';
import { bindResults, hideResults } from './scenes/results';
import { buildPickups } from './weapons/pickups';

const play = (): void => {
  toggleMenu(false);
  startRace(selectedCar());
};

buildCircuit();
buildPickups();
bindInput();
buildMenu(play);
bindResults(play, () => {
  stopRace();
  hideResults();
  toggleMenu(true);
});
addEventListener('resize', resize);
resize();
menuView();
startLoop((dt, real) => {
  updateRace(dt, real);
  render();
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number; player: { x: number; y: number } | null } }
}
window.__havoc = () => ({
  running: state.running,
  progress: state.player?.progress ?? 0,
  offset: state.player?.offset ?? 0,
  player: state.player && { x: state.player.x, y: state.player.z },
});
