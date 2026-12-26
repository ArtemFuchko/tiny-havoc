import { Raycaster, Vector2, Vector3 } from 'three';
import { gaze } from '../core/camera';
import { clamp, damp } from '../core/math';
import { aimSun, camera, view } from '../core/renderer';
import { SQUARE, lotOf } from './layout';

// The camera over the town. It looks from above, always from the same side, and rides from garage to garage.
export type Sight = 'plot' | 'work' | 'town';
/** Distance, height above the ground as an angle, field of view, and how much the middle of the picture makes room for the cards. */
const SIGHTS: Record<Sight, { far: number; pitch: number; fov: number; low: number }> = {
  plot: { far: 35, pitch: 0.66, fov: 34, low: 0.4 },
  work: { far: 35, pitch: 0.86, fov: 34, low: 0.4 },
  town: { far: 150, pitch: 0.92, fov: 40, low: 0 },
};
const SIDE = Math.PI / 4; // the camera stands in front of the gate and beside it
const TURN = 1.1; // so far the player can turn it to both sides
const [LOWEST, HIGHEST] = [0.42, 1.35];

let sight: Sight = 'plot';
let on = false;
let extra = { turn: 0, tilt: 0, closer: 1 };
const now = { x: 0, z: 0, y: 0, turn: SIDE, pitch: 0.7, far: 150, fov: 34 };
const goal = { x: 0, z: 0 };
const [eye, at] = [new Vector3(), new Vector3()];

/** On a phone the shelf covers more of the picture. */
const cramped = (): boolean => view.height < 520;

export const isLooking = (): boolean => on;
export const sightNow = (): Sight => sight;

/** Rides to a garage, `floor` is the height of the town. */
export function lookAt(car: string, wanted: Sight, floor: number, jump = false): void {
  const spot = wanted === 'town' ? SQUARE : lotOf(car);
  if (wanted !== sight) extra = { turn: 0, tilt: 0, closer: 1 };
  [sight, now.y] = [wanted, floor];
  Object.assign(goal, wanted === 'town' ? { x: spot.x - 20, z: spot.z + 5 } : wanted === 'work' ? { x: spot.x + (cramped() ? 1.7 : 0.7), z: spot.z + (cramped() ? 1.9 : 0.9) } : { x: spot.x - 0.2, z: spot.z - 0.6 }); // the shelf covers the corner in front
  if (jump || !on) Object.assign(now, goal, { far: SIGHTS[wanted].far * (on ? 1 : 1.5) });
  on = true;
}
export const stopLooking = (): void => void (on = false);

/** The player turns the picture with a finger. */
export function turnView(dx: number, dy: number, closer = 1): void {
  extra.turn = clamp(extra.turn + (dx / view.width) * 2.6, -TURN, TURN);
  extra.tilt += (dy / view.height) * 1.4;
  extra.tilt = clamp(SIGHTS[sight].pitch + extra.tilt, LOWEST, HIGHEST) - SIGHTS[sight].pitch;
  extra.closer = clamp(extra.closer * closer, 0.8, 1.9);
}

export function updateView(dt: number): void {
  if (!on) return;
  const { far, pitch, fov, low } = SIGHTS[sight];
  const share = damp(4.2, dt);
  now.x += (goal.x - now.x) * share;
  now.z += (goal.z - now.z) * share;
  now.turn += (SIDE + extra.turn - now.turn) * damp(9, dt);
  now.pitch += (pitch + extra.tilt - now.pitch) * damp(6, dt);
  const room = view.width < view.height ? 1.5 : sight === 'work' && cramped() ? 1.13 : 1;
  now.far += ((far * room) / extra.closer - now.far) * share;
  now.fov += (fov - now.fov) * share;
  at.set(now.x, now.y + low, now.z);
  eye.set(Math.cos(now.turn) * Math.cos(now.pitch), Math.sin(now.pitch), Math.sin(now.turn) * Math.cos(now.pitch)).multiplyScalar(now.far).add(at);
  gaze(eye, at, now.fov);
  camera.updateMatrixWorld();
  aimSun(now.x, now.z, now.y);
}

const ray = new Raycaster();
const pixel = new Vector2();
/** What lies under a pixel: the ray itself and the place where it meets the ground. */
export function pointed(px: number, py: number, high = 0): { ray: Raycaster; x: number; z: number } {
  pixel.set((px / view.width) * 2 - 1, 1 - (py / view.height) * 2);
  ray.setFromCamera(pixel, camera);
  const { origin, direction } = ray.ray;
  const t = (now.y + high - origin.y) / direction.y;
  return { ray, x: origin.x + direction.x * t, z: origin.z + direction.z * t };
}
