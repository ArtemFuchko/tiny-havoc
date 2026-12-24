import { angleDelta, clamp } from '../core/math';
import { state } from '../core/state';
import type { DriveInput, Racer } from '../core/types';
import { TRACK_LENGTH, pointAt } from '../maps/track';
import { drive } from '../vehicles/physics';
import { shoot } from '../weapons/projectiles';

const PACE = 31;

/** Steers to a point ahead on the rival's own lane, using the same physics as the player. */
function steerAhead(car: Racer): DriveInput {
  const p = pointAt(car.progress + 9 + car.speed * 0.25);
  const lane = car.lane + Math.sin(state.elapsed * 0.6 + car.pace * 40) * 1.2;
  const target = Math.atan2(-(p.z + p.tx * lane - car.z), p.x - p.tz * lane - car.x);
  return { steer: clamp(-angleDelta(car.heading, target) * 2.6, -1, 1), throttle: 1, boost: false };
}

export function updateRival(car: Racer, player: Racer, dt: number): void {
  // Light rubber band keeps the pack around the player.
  const gap = clamp((player.progress - car.progress) / 60, -1, 1);
  drive(car, steerAhead(car), dt, PACE * car.pace + gap * 2.5);
  car.cooldown = Math.max(0, car.cooldown - dt);
  const near = Math.abs(player.progress - car.progress) < TRACK_LENGTH * 0.08;
  if (car.cooldown === 0 && near && Math.random() < dt * 0.11) {
    shoot(car, 'BLASTER');
    car.cooldown = 1.9;
  }
}
