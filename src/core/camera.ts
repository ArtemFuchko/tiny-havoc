import { PerspectiveCamera, Vector3 } from 'three';
import { angleDelta, clamp, damp } from './math';
import { camera } from './renderer';
import { isBoosting, type Racer } from './types';

// Low chase camera behind the car, far enough back to see who is catching up.
const BACK = 17;
const UP = 10;
const LOOK_AHEAD = 6;
const LOOK_HEIGHT = 0.8;
const FOV = 56;
const BOOST_FOV = 66;

let yaw = 0;
let floor = 0; // smoothed height the camera stands on
let shake = 0;
const target = new Vector3();

function setFov(view: PerspectiveCamera, fov: number): void {
  if (Math.abs(view.fov - fov) < 0.02) return;
  view.fov = fov;
  view.updateProjectionMatrix();
}

export function shakeCamera(power: number): void {
  shake = Math.max(shake, power);
}

export function followCar(car: Racer, dt: number, snap = false): void {
  yaw += angleDelta(yaw, car.heading) * (snap ? 1 : damp(4.2, dt));
  // Rises with a jump, but does not follow a car into a hole.
  floor += (car.road + Math.max(0, car.y - car.road) * 0.55 - floor) * (snap ? 1 : damp(7, dt));
  const fx = Math.cos(yaw);
  const fz = -Math.sin(yaw);
  shake *= 1 - damp(7, dt);
  const jolt = (): number => (Math.random() - 0.5) * shake;
  camera.position.set(car.x - fx * BACK + jolt(), floor + UP + jolt(), car.z - fz * BACK + jolt());
  target.set(car.x + fx * LOOK_AHEAD, floor + LOOK_HEIGHT + clamp(car.slope, -0.3, 0.3) * LOOK_AHEAD, car.z + fz * LOOK_AHEAD);
  camera.lookAt(target);
  setFov(camera, snap ? FOV : camera.fov + ((isBoosting(car) ? BOOST_FOV : FOV) - camera.fov) * damp(4, dt));
}

/** Slow orbit around the car in the menu; the car sits in the free right half of the screen. */
export function orbit(x: number, y: number, z: number, angle: number, height: number): void {
  const wide = innerWidth > innerHeight;
  if (wide) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.24, 0, innerWidth, innerHeight);
  else camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.3, innerWidth, innerHeight);
  setFov(camera, 34);
  const r = wide ? 11.5 : 17;
  camera.position.set(x + Math.cos(angle) * r, y + height, z + Math.sin(angle) * r);
  camera.lookAt(x, y + 0.7, z);
}

export function leaveOrbit(): void {
  camera.clearViewOffset();
}
