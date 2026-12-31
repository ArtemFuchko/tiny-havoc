import { Raycaster, Vector2, Vector3 } from 'three';
import { gaze } from '../core/camera';
import { clamp, damp } from '../core/math';
import { aimSun, camera, view } from '../core/renderer';
import { lotOf, square } from './layout';
import { LARGEST, SIZE, frontOf, rightOf } from './places';
import { landOf } from './plots';
import { townNow } from './which';

// The camera over the town. It looks from above, always from the same side, and rides from garage to garage.
export type Sight = 'plot' | 'work' | 'draw' | 'roof' | 'town'; // draw: the whole yard from high above
/** Distance, height above the ground as an angle, field of view, and how much the middle of the picture makes room for the cards. */
const SIGHTS: Record<Sight, { far: number; pitch: number; fov: number; low: number }> = {
  plot: { far: 35, pitch: 0.66, fov: 34, low: 0.4 },
  work: { far: 35, pitch: 0.86, fov: 34, low: 0.4 },
  draw: { far: 37, pitch: 1.02, fov: 34, low: 0 },
  roof: { far: 24, pitch: 0.6, fov: 34, low: 2.6 },
  town: { far: 250, pitch: 0.88, fov: 40, low: 0 },
};
const SIDE = Math.PI / 4; // the camera stands in front of the gate and beside it
const TURN = 1.1; // so far the player can turn it to both sides
const ROAM = 95; // metres from the square that the picture of the town can be moved
const [LOWEST, HIGHEST] = [0.42, 1.35];

let sight: Sight = 'plot';
let on = false;
const calm = { turn: 0, tilt: 0, closer: 1, x: 0, z: 0 };
let extra = { ...calm }; // what the player has done: turned, brought closer, moved over the plot
let car = '';
const now = { x: 0, z: 0, y: 0, turn: SIDE, pitch: 0.7, far: 150, fov: 34 };
const goal = { x: 0, z: 0 };
const [eye, at] = [new Vector3(), new Vector3()];

/** On a phone the shelf covers more of the picture. */
const cramped = (): boolean => view.height < 520;

export const isLooking = (): boolean => on;
export const sightNow = (): Sight => sight;
/** The middle of the picture on the ground. */
export const lookingAt = (): { x: number; z: number } => ({ x: now.x + moved.x, z: now.z + moved.z });

/** Rides to a garage, `floor` is the height of the town. */
export function lookAt(name: string, wanted: Sight, floor: number, jump = false): void {
  const spot = wanted === 'town' ? square() : lotOf(name);
  if (wanted !== sight) extra = { ...calm };
  else if (name !== car) Object.assign(extra, { x: 0, z: 0 });
  [sight, now.y, car] = [wanted, floor, name];
  const [wider, deeper] = [rightOf(landOf(name)) - rightOf(0), frontOf(landOf(name)) - frontOf(0)];
  Object.assign(goal, wanted === 'town' ? { x: spot.x - (cramped() ? 38 : 26), z: spot.z - (cramped() ? 12 : 0) } : wanted === 'work' ? { x: spot.x + (cramped() ? 1.7 : 0.7) + wider * 0.3, z: spot.z + (cramped() ? 1.9 : 0.9) + deeper * 0.3 } : wanted === 'draw' ? { x: spot.x + wider / 2 + 1.5, z: spot.z + deeper / 2 + 1.5 } : wanted === 'roof' ? { x: spot.x - 1.6, z: spot.z - 1.4 } : { x: spot.x - 0.2 + wider * 0.12, z: spot.z - 0.6 + deeper * 0.16 }); // the shelf covers the corner in front
  if (jump || !on) Object.assign(now, goal, { far: SIGHTS[wanted].far * (on ? 1 : 1.5) });
  on = true;
}
/** Whether something on the ground is in the picture of a plot, or close to its edge. */
export function inPicture(name: string, x: number, z: number): boolean {
  const { x: mx, z: mz } = lotOf(name);
  const { far, pitch, fov } = SIGHTS.plot;
  const [near, side] = [(x - mx) * Math.cos(SIDE) + (z - mz) * Math.sin(SIDE), (x - mx) * Math.sin(SIDE) - (z - mz) * Math.cos(SIDE)]; // towards the camera and across the picture
  const deep = far - near * Math.cos(pitch);
  const high = deep * Math.tan((fov * Math.PI) / 360);
  return deep > 0 && Math.abs(side) < high * (view.width / view.height) * 1.2 + 3 && Math.abs(near * Math.sin(pitch)) < high * 1.2 + 4; // things are taller than their place
}
/** Something moves through the town and the camera goes with it. */
export function glanceAt(x: number, z: number): void {
  [sight, extra] = ['plot', { ...calm }];
  Object.assign(goal, { x, z });
}
export const stopLooking = (): void => void (on = false);

/** The player turns the picture with a finger. */
export function turnView(dx: number, dy: number, closer = 1): void {
  extra.turn = clamp(extra.turn + (dx / view.width) * 2.6, -TURN, TURN);
  extra.tilt += (dy / view.height) * 1.4;
  extra.tilt = clamp(SIGHTS[sight].pitch + extra.tilt, LOWEST, HIGHEST) - SIGHTS[sight].pitch;
  extra.closer = clamp(extra.closer * closer, sight === 'town' ? 0.8 : 0.4, sight === 'town' ? 5 : 1.9);
}
/** One finger over the map: it turns the whole town, from close by it moves along the streets. */
export const dragView = (dx: number, dy: number): void => (sight === 'town' && extra.closer > 1.2 ? slideView(dx, dy) : turnView(dx, dy));

/** The player pulls the plot under the camera; the picture follows the finger. */
export function slideView(dx: number, dy: number): void {
  const metre = view.height / (2 * now.far * Math.tan((now.fov * Math.PI) / 360)); // in pixels
  const [side, away] = [dx / metre, dy / metre / Math.sin(now.pitch)];
  const { x, z } = goal;
  if (sight === 'town') {
    const { x: mx, z: mz } = square();
    extra.x = clamp(x + extra.x - Math.sin(now.turn) * side - Math.cos(now.turn) * away, mx - ROAM, mx + ROAM) - x;
    extra.z = clamp(z + extra.z + Math.cos(now.turn) * side - Math.sin(now.turn) * away, mz - ROAM, mz + ROAM) - z;
    return;
  }
  const lot = lotOf(car);
  extra.x = clamp(x + extra.x - Math.sin(now.turn) * side - Math.cos(now.turn) * away, lot.x + LARGEST.left + 1.5, lot.x + rightOf(landOf(car)) - 1) - x;
  extra.z = clamp(z + extra.z + Math.cos(now.turn) * side - Math.sin(now.turn) * away, lot.z - SIZE.z / 2 + 2, lot.z + frontOf(landOf(car)) - 1) - z;
}
/** Which way over the ground is right and which is up on the screen, for the arrow keys. */
export const headings = (): { right: readonly [x: number, z: number]; up: readonly [x: number, z: number] } =>
  ({ right: [Math.sin(now.turn), -Math.cos(now.turn)], up: [-Math.cos(now.turn), -Math.sin(now.turn)] });

const moved = { x: 0, z: 0 }; // what is seen of `extra`
export function updateView(dt: number): void {
  if (!on) return;
  const { pitch, fov, low } = SIGHTS[sight];
  const far = SIGHTS[sight].far + (sight === 'town' ? { winter: 22, yard: 0, jungle: 16 }[townNow()] : 0) + (sight === 'draw' ? (rightOf(landOf(car)) - rightOf(0) + frontOf(landOf(car)) - frontOf(0)) * 0.62 : 0);
  const share = damp(4.2, dt);
  now.x += (goal.x - now.x) * share;
  now.z += (goal.z - now.z) * share;
  moved.x += (extra.x - moved.x) * damp(18, dt);
  moved.z += (extra.z - moved.z) * damp(18, dt);
  now.turn += (SIDE + extra.turn - now.turn) * damp(9, dt);
  now.pitch += (pitch + extra.tilt - now.pitch) * damp(6, dt);
  const room = view.width < view.height ? 1.5 : sight === 'work' && cramped() ? 1.13 : 1;
  now.far += ((far * room) / extra.closer - now.far) * share;
  now.fov += (fov - now.fov) * share;
  at.set(now.x + moved.x, now.y + low, now.z + moved.z);
  eye.set(Math.cos(now.turn) * Math.cos(now.pitch), Math.sin(now.pitch), Math.sin(now.turn) * Math.cos(now.pitch)).multiplyScalar(now.far).add(at);
  gaze(eye, at, now.fov);
  camera.updateMatrixWorld();
  aimSun(at.x, at.z, now.y);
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
