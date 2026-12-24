import { el } from '../ui/dom';
import { showMenu } from './menu';

export function showResults(score: number, onRestart: () => void): void {
  el('#card').innerHTML =
    '<h1>RACE OVER</h1><div class="slogan">TINY HAVOC GRAND PRIX</div>' +
    `<p>Race finished. Combat bonus: <strong>${score}</strong> points.</p>` +
    '<button id="start">RACE AGAIN</button><small>GRAB. BLAST. LAST.</small>';
  showMenu(onRestart);
}
