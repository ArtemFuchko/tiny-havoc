import { Vector3 } from 'three';
import { gaze } from '../core/camera';
import { clamp } from '../core/math';
import { camera, view } from '../core/renderer';
import { CARS, GIANT, LONG, PLINTH, spotOf } from './places';

// The camera of a hall. At rest it sees all eight cars, a tap brings it close to one of them. How wide it looks comes from the free part of the screen, so nobody ever stands behind a button.
export interface Area { left: number; top: number; right: number; bottom: number } // pixels of the page
interface Shot { eye: Vector3; at: Vector3; fov: number; right: number; down: number }

const ALL = { eye: new Vector3(26, 7.9, 0), at: new Vector3(-1.5, 2.4, 0) };
const ENTERS = new Vector3(20.5, 4.4, 3); // the way in begins low and close to the front row
const [COMES, NEARS, LEAVES] = [1.25, 0.7, 0.9]; // seconds
const [TIGHT, WIDE] = [16, 62]; // degrees
const TALL = 2.7; // of a car on its plinth, the highest are a little more

/** Corners of a plinth and of the car on it. */
function boxOf(car: string, high = TALL): Vector3[] {
  const { x, y, z, turn } = spotOf(car);
  const a = (turn * Math.PI) / 180;
  return [-1, 1].flatMap((l) => [-1, 1].flatMap((w) => [0, PLINTH + high].map((up) => {
    const [ahead, aside] = [(l * LONG) / 2, w * 1.9];
    return new Vector3(x + Math.cos(a) * ahead + Math.sin(a) * aside, y + up, z - Math.sin(a) * ahead + Math.cos(a) * aside);
  })));
}
const WHOLE = [...CARS.flatMap((car) => boxOf(car)), new Vector3(GIANT.x, 6.2, GIANT.z), new Vector3(GIANT.x + 2, 0.5, GIANT.z - 2.2)];

const [ahead, right, up] = [new Vector3(), new Vector3(), new Vector3()];
/** How the points lie in the picture of a camera at `eye`, as tangents, and what lens puts them into the free part of the screen. */
function fit(eye: Vector3, at: Vector3, points: readonly Vector3[], area: Area): Shot {
  ahead.subVectors(at, eye).normalize();
  right.set(-ahead.z, 0, ahead.x).normalize();
  up.crossVectors(right, ahead);
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const point of points) {
    const to = point.clone().sub(eye);
    const far = to.dot(ahead);
    const [x, y] = [to.dot(right) / far, to.dot(up) / far];
    [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
  }
  const size = Math.min((area.right - area.left) / (x1 - x0), (area.bottom - area.top) / (y1 - y0)); // pixels of a whole tangent
  const fov = clamp((2 * Math.atan(view.height / 2 / size) * 180) / Math.PI, TIGHT, WIDE);
  const real = view.height / 2 / Math.tan((fov * Math.PI) / 360);
  return {
    eye, at, fov,
    right: ((area.left + area.right - view.width) / 2 - (real * (x0 + x1)) / 2) / view.width,
    down: ((area.top + area.bottom - view.height) / 2 + (real * (y0 + y1)) / 2) / view.height,
  };
}

function shotOf(car: string | null, area: Area): Shot {
  if (!car) return fit(ALL.eye, ALL.at, WHOLE, area);
  const { x, y, z } = spotOf(car);
  return fit(new Vector3(x + 12, y + (y ? 8.2 : 5), z * 0.8), new Vector3(x, y + 1.6, z), boxOf(car, 2.2), area); // over the heads of the row in front
}

let from: Shot | null = null;
let now: Shot | null = null;
let goal: Shot | null = null;
let [time, long, sway] = [0, 1, 0];

/** Rides to a car, or back to where all of them are seen. `enter` starts from the way in, `jump` is there at once. */
export function lookAtStand(car: string | null, area: Area, how: 'ride' | 'enter' | 'jump' = 'ride'): void {
  goal = shotOf(car, area);
  if (how === 'enter') now = { ...goal, eye: ENTERS, fov: goal.fov * 0.86 };
  from = how === 'jump' || !now ? goal : now;
  [time, long] = [0, how === 'enter' ? COMES : car ? NEARS : LEAVES];
}
export const isRiding = (): boolean => time < long;

export function moveView(dt: number, high: number): void {
  if (!from || !goal) return;
  time += dt;
  sway += dt;
  const t = clamp(time / long, 0, 1);
  const k = 1 - (1 - t) ** 3;
  const mix = (a: number, b: number): number => a + (b - a) * k;
  now = { eye: from.eye.clone().lerp(goal.eye, k), at: from.at.clone().lerp(goal.at, k), fov: mix(from.fov, goal.fov), right: mix(from.right, goal.right), down: mix(from.down, goal.down) };
  const eye = now.eye.clone();
  eye.z += Math.sin(sway * 0.45) * 0.5; // it breathes
  eye.y += high;
  gaze(eye, now.at.clone().setY(now.at.y + high), now.fov, now.right, now.down);
}

const seen = new Vector3();
/** Whose place lies under a finger. What stands in front wins. */
export function placeUnder(x: number, y: number, high: number): string | null {
  const rect = (points: readonly Vector3[]): boolean => {
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const point of points) {
      seen.copy(point).setY(point.y + high).project(camera);
      const [px, py] = [((seen.x + 1) / 2) * view.width, ((1 - seen.y) / 2) * view.height];
      [x0, x1, y0, y1] = [Math.min(x0, px), Math.max(x1, px), Math.min(y0, py), Math.max(y1, py)];
    }
    const edge = (x1 - x0) * 0.06;
    return x > x0 + edge && x < x1 - edge && y > y0 && y < y1;
  };
  const near = [...CARS].sort((a, b) => spotOf(b).x - spotOf(a).x);
  const giant = [-2.4, 2.4].flatMap((dx) => [-2.6, 2.6].flatMap((dz) => [0, 6].map((dy) => new Vector3(GIANT.x + dx, dy, GIANT.z + dz))));
  return near.find((car) => rect(boxOf(car, 2))) ?? (rect(giant) ? 'giant' : null);
}
