import { Vector3 } from 'three';
import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { dust, sparks, tyreSmoke } from '../core/fx';
import { view } from '../core/renderer';
import { updateScreen } from '../core/screen';
import { freeze, soak, splash, updateWet } from '../core/wet';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { above } from '../maps/stunts';
import { plan } from '../maps/track';
import { drawGlass } from '../ui/glass';
import type { CarModel } from '../vehicles/model';
import { POPS } from '../weapons/damage';

// What cars leave behind in a race: smoke of tyres, dust, a thud after a jump, water and snow on the glass.
const BURNOUT = 1.6; // seconds before and after the start

/** Every car smokes while it spins, the Drifter also on the start line and in every hard corner. */
export function smokeTyres(car: Racer, { smoking, root }: CarModel, dt: number): void {
  const starting = state.countdown > 0 ? state.countdown < BURNOUT : state.elapsed < BURNOUT;
  if (car.stun > 0 && car.speed > 6 && !car.air) {
    const { x, y, z } = above(car);
    if (Math.random() < dt * 46) tyreSmoke(x + (Math.random() - 0.5) * 3, y, z + (Math.random() - 0.5) * 3); // it slides across the road
    if (car.broken) for (let i = 0; i < dt * 130; i++) sparks(x + (Math.random() - 0.5) * 2.4, y, z + (Math.random() - 0.5) * 2.4); // on its belly
  }
  const sliding = Math.abs(car.steer) > 0.45 && car.speed > 24 && car.stun <= 0;
  if ((!starting && !sliding) || car.air) return;
  for (const { at: [x, , z] } of smoking) {
    const wheel = root.localToWorld(new Vector3(x, 0, z));
    if (Math.random() < dt * (starting ? 34 : 22)) tyreSmoke(wheel.x, wheel.y, wheel.z);
  }
}

const flat = new WeakSet<Racer>();
/** A flat car jumps back into its shape with the sound of a spring. */
export function springBack(car: Racer): void {
  if (car.flat > POPS) flat.add(car);
  else if (flat.delete(car) && car.flat > 0) sound('boing', car);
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

/** Under every jump there is something wet: cold water freezes the glass, oil runs down it. */
function fallIn(): void {
  if (soaked) return;
  soaked = true;
  sound('splash');
  if (plan.dirt === 'snow') freeze();
  else if (plan.theme === 'jungle') soak();
  else splash('oil', 5, 1.1);
}

/** What the player's car throws onto the glass. */
export function dirtyGlass(car: Racer, dt: number): void {
  if (!car.air) soaked = false;
  else if (car.y < car.road - FALLEN) fallIn();
  updateScreen(car, dt);
  updateWet(dt, Math.min(1, Math.max(0, car.speed) / car.top), view.width / view.height);
  drawGlass();
}
