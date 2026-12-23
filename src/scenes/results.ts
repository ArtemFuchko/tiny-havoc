import { el } from '../ui/dom';
import { showMenu } from './menu';

export function showResults(score: number, onRestart: () => void): void {
  el('#card').innerHTML =
    `<h1>WIPED OUT</h1><div class="slogan">SCORE: ${score}</div><p>Your toy car has seen better days.</p>` +
    '<button id="start">RUN IT BACK</button><small>TINY HAVOC · GRAB. BLAST. LAST.</small>';
  showMenu(onRestart);
}
