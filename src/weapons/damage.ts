import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { explode, sparkle } from '../core/fx';
import { slowDown, splash } from '../core/screen';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { plan } from '../maps/track';

export const SPIN_TIME = 1.5;
const SAFE_AFTER_SPIN = 2;
const SAFE_AFTER_HIT = 0.7;
const IN_SIGHT = 75; // metres ahead at which the player can enjoy a good hit
const HIT_SLOWDOWN = 0.4; // share of the speed left after a hit that did not break the armor

const untouchable = (car: Racer): boolean => car.finished || car.immune > 0 || car.stun > 0 || car.ram > 0;

/** The shield takes one attack of any kind. */
export function blocks(car: Racer): boolean {
  if (car.shield <= 0) return false;
  car.shield = 0;
  car.immune = Math.max(car.immune, 0.4);
  sparkle({ x: car.x, y: car.y + 1.4, z: car.z }, '#59c8ff');
  sound('block', car);
  return true;
}

function feel(car: Racer, power: number): void {
  if (!car.isPlayer) return;
  state.damageFlash = 0.3;
  shakeCamera(power);
}

/** Full stop: the car spins and its armor comes back whole. Oil and air strikes do this at once. */
export function spin(car: Racer, by: Racer): boolean {
  if (untouchable(car) || blocks(car)) return false;
  car.stun = SPIN_TIME;
  if (car.isPlayer) state.deeds.spins++;
  car.immune = SPIN_TIME + SAFE_AFTER_SPIN;
  car.armor = car.spec.armor;
  Object.assign(car, { turbo: 0, pulled: 0, jolt: 0, confused: 0 });
  sound('spin', car);
  feel(car, 2.4);
  if (!by.isPlayer || by === car) return true;
  state.hits++;
  const ahead = car.progress - by.progress;
  if (ahead > -8 && ahead < IN_SIGHT) slowDown('hit');
  return true;
}

/** One normal hit: takes a piece of armor and most of the speed. The last piece makes the car spin. */
export function hit(car: Racer, by: Racer): boolean {
  if (untouchable(car)) return false;
  if (car.shield <= 0) {
    explode({ x: car.x, y: car.y + 0.8, z: car.z }, '#ff7a1f', 1);
    sound('hit', car);
    sound('bang', car);
    if (car.isPlayer) splash(plan.dirt, 2, 0.8);
  }
  if (car.armor <= 1) return spin(car, by);
  if (blocks(car)) return false;
  car.armor--;
  car.speed *= HIT_SLOWDOWN;
  car.vx *= HIT_SLOWDOWN;
  car.vz *= HIT_SLOWDOWN;
  car.turbo = 0;
  car.jolt = 0.6;
  car.immune = SAFE_AFTER_HIT;
  feel(car, 1.8);
  if (by.isPlayer) state.hits++;
  return true;
}
