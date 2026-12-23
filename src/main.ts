// TINY HAVOC entry point: wires input, scenes and the platform layer together.
import './ui/style.css';
import { resize } from './core/canvas';
import { bindInput } from './core/input';
import { startLoop, stopLoop } from './core/loop';
import { state } from './core/state';
import { platform } from './platform';
import { hideMenu, showMenu } from './scenes/menu';
import { renderRace, resetRace, updateRace } from './scenes/race';
import { showResults } from './scenes/results';

function start(): void {
  resetRace(wipedOut);
  state.running = true;
  hideMenu();
  platform.gameplayStart();
  startLoop((dt) => {
    updateRace(dt);
    renderRace();
  });
}

function wipedOut(): void {
  state.running = false;
  stopLoop();
  platform.gameplayStop();
  showResults(state.score, start);
}

window.addEventListener('resize', resize);
resize();
bindInput();
renderRace();
showMenu(start);

// read-only snapshot for the smoke test
(window as unknown as { __havoc: () => object }).__havoc = () => ({
  running: state.running,
  score: state.score,
  hp: state.hp,
  player: state.player ? { x: state.player.x, y: state.player.y } : null,
});
