import { Vector3 } from 'three';
import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { dust, tyreSmoke } from '../core/fx';
import { freeze, splash, updateScreen } from '../core/screen';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { above } from '../maps/stunts';
import { onGrass, TRACK_LENGTH, plan } from '../maps/track';
import { drawGlass } from '../ui/glass';
import type { CarModel } from '../vehicles/model';

// What cars leave behind in a race: smoke of tyres, dust, a thud after a jump, water and snow on the glass.
const BURNOUT = 1.6; // seconds before and after the start

/** Every car smokes while it spins, the Drifter also on the start line and in every hard corner. */
export function smokeTyres(car: Racer, { smoking, root }: CarModel, dt: number): void {
  const starting = state.countdown > 0 ? state.countdown < BURNOUT : state.elapsed < BURNOUT;
  if (car.stun > 0 && car.speed > 6 && !car.air) {
    const { x, y, z } = above(car);
    if (Math.random() < dt * 46) tyreSmoke(x + (Math.random() - 0.5) * 3, y, z + (Math.random() - 0.5) * 3); // it slides across the road
  }
  const sliding = Math.abs(car.steer) > 0.45 && car.speed > 24 && car.stun <= 0;
  if ((!starting && !sliding) || car.air) return;
  for (const { at: [x, , z] } of smoking) {
    const wheel = root.localToWorld(new Vector3(x, 0, z));
    if (Math.random() < dt * (starting ? 34 : 22)) tyreSmoke(wheel.x, wheel.y, wheel.z);
  }
}

/** Dust and a thud after a jump. */
export function touchDown(car: Racer): void {
  const { x, y, z } = above(car);
  for (let i = 0; i < 6 + car.bump * 10; i++) dust(x, y, z);
  sound('land', car);
  if (car.isPlayer) {
    state.deeds.jumps++;
    shakeCamera(car.bump * 1.6);
    if (car.bump > 0.45) splash(plan.dirt, 2, car.bump);
  }
  car.jolt = Math.max(car.jolt, car.bump * 0.45);
  car.bump = 0;
}

const FALLEN = 3; // metres under the road
let soaked = false; // once per fall

/** Cold water freezes the glass, ink runs down it. */
function fallIn(car: Racer): void {
  const metres = car.progress % TRACK_LENGTH;
  if (!plan.jumps.some(({ at, gap, wet }) => wet && metres > at - 5 && metres < at + gap + 5)) return;
  if (plan.dirt === 'snow') freeze();
  else if (!soaked) splash(plan.dirt, 5, 1.1);
  if (!soaked) sound('splash');
  soaked = true;
}

/** Dust beside the road. */
export function raiseDust(car: Racer, dt: number): void {
  if (car.air || !onGrass(car) || Math.abs(car.speed) <= 12 || Math.random() >= dt * 40) return;
  const { x, y, z } = above(car);
  dust(x, y, z);
}

/** What the player's car throws onto the glass. */
export function dirtyGlass(car: Racer, dt: number): void {
  if (car.air) {
    if (car.y < car.road - FALLEN) fallIn(car);
  } else if (onGrass(car) && car.speed > 22 && Math.random() < dt) splash(plan.dirt, 1, 0.55);
  if (!car.air) soaked = false;
  updateScreen(car, dt);
  drawGlass();
}
