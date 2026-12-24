import { angleDelta, clamp, damp } from '../core/math';
import { state } from '../core/state';
import type { DriveInput, Racer } from '../core/types';
import { TRACK_LENGTH, WALL, pointAt } from '../maps/track';
import { drive } from '../vehicles/physics';
import { shoot } from '../weapons/projectiles';

const PACE = 40.5;
const CAR_GAP = 3.4; // sideways room a rival wants when passing

/** Moves the rival's line sideways when somebody is right in front or beside. */
function pickLine(car: Racer, dt: number): void {
  let dodge = 0;
  for (const other of state.racers) {
    if (other === car) continue;
    const ahead = other.progress - car.progress;
    const side = car.offset - other.offset;
    if (ahead < -3 || ahead > 14 || Math.abs(side) > CAR_GAP) continue;
    dodge += (side >= 0 ? 1 : -1) * (CAR_GAP - Math.abs(side));
  }
  const wanted = dodge === 0 ? car.lane : car.offset + dodge * 2;
  car.line += (clamp(wanted, -WALL + 4, WALL - 4) - car.line) * damp(dodge === 0 ? 0.7 : 4, dt);
}

/** Steers to a point ahead on the rival's own line, using the same physics as the player. */
function steerAhead(car: Racer): DriveInput {
  const p = pointAt(car.progress + 9 + car.speed * 0.3);
  const target = Math.atan2(-(p.z + p.tx * car.line - car.z), p.x - p.tz * car.line - car.x);
  return { steer: clamp(-angleDelta(car.heading, target) * 4, -1, 1), throttle: 1, boost: false };
}

export function updateRival(car: Racer, player: Racer, dt: number): void {
  // Light rubber band keeps the pack around the player.
  const gap = clamp((player.progress - car.progress) / 80, -1, 1);
  pickLine(car, dt);
  drive(car, steerAhead(car), dt, PACE * car.pace + gap * 3);
  car.cooldown = Math.max(0, car.cooldown - dt);
  const near = Math.abs(player.progress - car.progress) < TRACK_LENGTH * 0.08;
  if (car.cooldown === 0 && near && Math.random() < dt * 0.13) {
    shoot(car, 'BLASTER');
    car.cooldown = 1.9;
  }
}
