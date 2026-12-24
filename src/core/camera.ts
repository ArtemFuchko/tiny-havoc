import { Vector3 } from 'three';
import { angleDelta, clamp, damp } from './math';
import { camera } from './renderer';
import type { Racer } from './types';

const BACK = 13;
const UP = 25;
const LOOK_AHEAD = 5;

let yaw = 0;
const eye = new Vector3();

/** High chase camera: always behind the car, so left on the keys is left on the screen. */
export function followCar(car: Racer, dt: number, snap = false): void {
  yaw += angleDelta(yaw, car.heading) * (snap ? 1 : damp(3.6, dt));
  const zoom = clamp(1.25 / camera.aspect, 1, 1.75); // portrait phones need more height to see the road
  const fx = Math.cos(yaw);
  const fz = -Math.sin(yaw);
  eye.set(car.x - fx * BACK * zoom, UP * zoom, car.z - fz * BACK * zoom);
  camera.position.lerp(eye, snap ? 1 : damp(9, dt));
  camera.lookAt(car.x + fx * LOOK_AHEAD, 0, car.z + fz * LOOK_AHEAD);
}

export function menuView(): void {
  camera.position.set(0, 60, 95);
  camera.lookAt(0, 0, 0);
}
