import { LAPS, state } from '../core/state';
import type { Racer } from '../core/types';
import { TRACK_LENGTH } from '../maps/track';
import { el } from './dom';

const laps = (car: Racer): number => Math.max(0, car.progress / TRACK_LENGTH);

export function standings(): Racer[] {
  const { finishOrder } = state;
  const racing = state.racers.filter((r) => !r.finished).sort((a, b) => b.progress - a.progress);
  return [...finishOrder, ...racing];
}

export function updateHud(player: Racer): void {
  el('#position').textContent = `${standings().indexOf(player) + 1}/${state.racers.length}`;
  el('#lap').textContent = `${Math.min(LAPS, Math.floor(laps(player)) + 1)}/${LAPS}`;
  el('#speed').textContent = String(Math.round(Math.abs(player.speed) * 5));
  el('#weapon').textContent = state.weapon + (state.ammo ? ` ×${state.ammo}` : '');
  el('#boost-fill').style.width = `${state.boost}%`;
  el('#progress').style.width = `${Math.min(100, (laps(player) / LAPS) * 100)}%`;
  el('#damage').classList.toggle('show', state.damageFlash > 0);
}

export function updateCountdown(seconds: number): void {
  const box = el('#countdown');
  box.classList.toggle('hidden', seconds <= 0);
  box.textContent = seconds > 0.35 ? String(Math.min(3, Math.ceil(seconds))) : 'GO!';
}
