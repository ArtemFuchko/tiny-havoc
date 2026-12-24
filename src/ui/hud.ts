import { LAPS, state } from '../core/state';
import type { Racer } from '../core/types';
import { TRACK_LENGTH } from '../maps/track';
import { el } from './dom';
import { drawMinimap } from './minimap';

const laps = (car: Racer): number => Math.max(0, car.progress / TRACK_LENGTH);

export function standings(): Racer[] {
  const { finishOrder } = state;
  const racing = state.racers.filter((r) => !r.finished).sort((a, b) => b.progress - a.progress);
  return [...finishOrder, ...racing];
}

export function updateHud(player: Racer): void {
  el('#position').textContent = String(standings().indexOf(player) + 1);
  el('#field').textContent = `/${state.racers.length}`;
  el('#lap').textContent = String(Math.min(LAPS, Math.floor(laps(player)) + 1));
  el('#laps').textContent = `/${LAPS}`;
  el('#speed').textContent = String(Math.round(Math.abs(player.speed) * 5));
  el('#weapon').textContent = state.weapon + (state.ammo ? ` ×${state.ammo}` : '');
  document.body.dataset.weapon = state.weapon;
  el('#ammo').textContent = state.ammo ? String(state.ammo) : '';
  el('#boost-fill').style.width = `${state.boost}%`;
  el('#boost-button').style.setProperty('--fill', `${state.boost}%`);
  el('#damage').classList.toggle('show', state.damageFlash > 0);
  drawMinimap(state.racers);
}

export function updateCountdown(seconds: number): void {
  const box = el('#countdown');
  box.classList.toggle('hidden', seconds <= 0);
  box.textContent = seconds > 0.35 ? String(Math.min(3, Math.ceil(seconds))) : 'GO!';
}
