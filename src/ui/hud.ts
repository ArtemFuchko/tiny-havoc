import { LAPS, standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { TRACK_LENGTH } from '../maps/track';
import { MAX_CHARGES } from '../weapons/abilities';
import { ABILITY_INFO, abilityIcon } from './abilityInfo';
import { el } from './dom';
import { drawMinimap } from './minimap';
import { pips } from './tags';

let shown = '';

/** Puts the icons and names of the chosen car on the buttons. */
export function setupHud(player: Racer): void {
  const { action, super: ultimate } = player.spec;
  el('#action-icon').innerHTML = abilityIcon(action);
  el('#super-icon').innerHTML = abilityIcon(ultimate);
  el('#action-name').textContent = ABILITY_INFO[action].title;
  el('#super-name').textContent = ABILITY_INFO[ultimate].title;
  shown = '';
}

function updatePips(player: Racer): void {
  const now = `${player.armor}|${player.charges}|${player.shield > 0}`;
  if (now === shown) return;
  shown = now;
  el('#armor').innerHTML = pips(player.armor, player.spec.armor);
  el('#armor').classList.toggle('shielded', player.shield > 0);
  for (const id of ['#charges', '#charges-touch']) el(id).innerHTML = pips(player.charges, MAX_CHARGES);
  el('#action-button').classList.toggle('empty', player.charges === 0);
}

export function updateHud(player: Racer): void {
  const lap = Math.max(0, Math.floor(player.progress / TRACK_LENGTH));
  el('#position').textContent = String(standings().indexOf(player) + 1);
  el('#field').textContent = `/${state.racers.length}`;
  el('#lap').textContent = String(Math.min(LAPS, lap + 1));
  el('#laps').textContent = `/${LAPS}`;
  el('#speed').textContent = String(Math.round(Math.abs(player.speed) * 5));
  updatePips(player);
  document.body.style.setProperty('--super', `${player.superMeter * 100}%`);
  document.body.classList.toggle('super-ready', player.superMeter >= 1);
  document.body.classList.toggle('confused', player.confused > 0);
  el('#damage').classList.toggle('show', state.damageFlash > 0);
  drawMinimap(state.racers);
}

export function updateCountdown(seconds: number): void {
  const box = el('#countdown');
  box.classList.toggle('hidden', seconds <= 0);
  box.textContent = seconds > 0.35 ? String(Math.min(3, Math.ceil(seconds))) : 'GO!';
}
