import { dist, pick, rand } from '../core/math';
import { state } from '../core/state';
import type { Car } from '../core/types';
import { createCar } from '../vehicles/car';
import { shoot } from '../weapons/bullets';

const COLORS = ['#d75a45', '#65a5a0', '#8c82bd'] as const;

/** Rivals enter from a random edge every 1.4-2.4 s, up to 6 at a time. */
export function spawnRivals(dt: number): void {
  state.spawn -= dt;
  if (state.spawn > 0 || state.enemies.length >= 6) return;
  const { w, h } = state;
  const side = Math.floor(rand(0, 4));
  const x = side === 0 ? 0 : side === 1 ? w : rand(0, w);
  const y = side === 2 ? 0 : side === 3 ? h : rand(0, h);
  state.enemies.push(createCar(x, y, pick(COLORS), rand(0, Math.PI * 2), 0.95));
  state.spawn = rand(1.4, 2.4);
}

/** Simple chase: face the player, creep forward, fire when within 330 px. */
export function steerRivals(target: Car, dt: number): void {
  for (const e of state.enemies) {
    const a = Math.atan2(target.y - e.y, target.x - e.x);
    e.a = a;
    e.x += Math.cos(a) * 62 * dt;
    e.y += Math.sin(a) * 62 * dt;
    e.cd -= dt;
    if (e.cd <= 0 && dist(e, target) < 330) {
      shoot(e, a, true);
      e.cd = rand(1.2, 2);
    }
  }
}
