import { PerspectiveCamera, Vector3 } from 'three';
import { angleDelta, clamp, damp } from './math';
import { pace } from './pace';
import { camera, view } from './renderer';
import { isBoosting, type Racer } from './types';
import { flatWay, real, twistAt } from '../maps/stunts';
import { routeInfo } from '../maps/track';

// Low chase camera behind the car, far enough back to see who is catching up.
const back = (): number => 17 - 2.6 * pace.closer;
const up = (): number => 10 - 2.8 * pace.closer;
const LOOK_AHEAD = 6;
const LOOK_HEIGHT = 0.8;
const wide = (): number => 56 + 6 * pace.closer;
const wider = (): number => 66 + 7 * pace.closer;
const LEAN = { closer: 4.5, lower: 2.6, fov: 8 }; // while time almost stands still
const WALK = 0.24; // radians per second around the car after the finish

const smooth = (t: number): number => t * t * (3 - 2 * t);

let yaw = 0;
let floor = 0; // smoothed height the camera stands on
let height = up(); // of the camera over the road
let shake = 0;
let lens = wide(); // field of view without the lean
const target = new Vector3();
const straightUp = new Vector3(0, 1, 0);

function setFov(view: PerspectiveCamera, fov: number): void {
  if (Math.abs(view.fov - fov) < 0.02) return;
  view.fov = fov;
  view.updateProjectionMatrix();
}

export function shakeCamera(power: number): void {
  shake = Math.max(shake, power);
}

const HOP = 4; // metres: higher than a usual jump the camera flies along
/** `room` is the height left under a roof, the camera goes lower there. `lean` 0 to 1 brings it closer to the car. */
export function followCar(car: Racer, dt: number, room = Infinity, snap = false, lean = 0): void {
  yaw += angleDelta(yaw, car.heading) * (snap ? 1 : damp(4.2, dt));
  // Rises with a jump, but does not follow a car into a hole.
  const high = Math.max(0, car.y - car.road);
  floor += (car.road + (high < HOP ? high * 0.55 : high - HOP * 0.45) - floor) * (snap ? 1 : damp(7, dt));
  height += (Math.min(up(), room) - height) * (snap ? 1 : damp(6, dt));
  const fx = Math.cos(yaw);
  const fz = -Math.sin(yaw);
  shake *= 1 - damp(7, dt);
  const jolt = (): number => (Math.random() - 0.5) * shake;
  const behind = -flatWay(car.progress, LEAN.closer * lean - back(), car.route);
  const ahead = flatWay(car.progress, LOOK_AHEAD, car.route);
  const eye = target.set(car.x - fx * behind + jolt(), floor + height - Math.min(LEAN.lower, height * 0.3) * lean + jolt(), car.z - fz * behind + jolt());
  // Through a loop and along a wall the camera goes the same way as the car.
  const { scale } = routeInfo(car.route);
  camera.position.copy(real(eye, car.progress - behind * scale, car.route, true));
  camera.up.copy(straightUp).applyQuaternion(twistAt(eye, car.progress - behind * scale, car.route, true));
  target.set(car.x + fx * ahead, floor + LOOK_HEIGHT + clamp(car.slope, -0.3, 0.3) * LOOK_AHEAD, car.z + fz * ahead);
  camera.lookAt(real(target, car.progress + ahead * scale, car.route));
  lens = snap ? wide() : lens + ((isBoosting(car) ? wider() : wide()) - lens) * damp(4, dt);
  setFov(camera, lens - LEAN.fov * lean);
}

/** Moves the middle of the picture by a share of the screen, because panels cover a part of it. */
function makeRoom(share: number, right = 0.24, down = 0): void {
  const { width, height } = view;
  if (width > height) camera.setViewOffset(width, height, -width * right * share, -height * down * share, width, height);
  else camera.setViewOffset(width, height, 0, height * 0.3 * share, width, height);
}

/** After the finish the camera leaves its place behind the car and slowly walks around it. `since` is the time after the finish. */
export function admireCar(car: Racer, since: number, dt: number, room = Infinity): void {
  const share = smooth(clamp(since / 1.6, 0, 1));
  yaw += angleDelta(yaw, car.heading) * damp(4.2, dt);
  floor += (Math.max(car.road, car.y) - floor) * damp(7, dt); // jumps together with the car
  const angle = yaw + Math.max(0, since - 0.6) * WALK;
  const away = back() + (13 - back()) * share;
  const eye = target.set(car.x - Math.cos(angle) * away, floor + Math.min(room, up() + (5.4 - up()) * share), car.z + Math.sin(angle) * away);
  // Whoever leads or has blown up may be in a loop.
  camera.position.copy(real(eye, car.progress, car.route, true));
  camera.up.copy(straightUp).applyQuaternion(twistAt(eye, car.progress, car.route, true));
  target.set(car.x + Math.cos(yaw) * LOOK_AHEAD * (1 - share), floor + LOOK_HEIGHT, car.z - Math.sin(yaw) * LOOK_AHEAD * (1 - share));
  camera.lookAt(real(target, car.progress, car.route));
  setFov(camera, camera.fov + (46 - camera.fov) * damp(3, dt));
  makeRoom(share);
}

/** Slow orbit around the car in the menu; the car sits between the tabs, the card and the shelf. */
export function orbit(x: number, y: number, z: number, angle: number, high: number): void {
  camera.up.copy(straightUp);
  const lying = view.width > view.height;
  makeRoom(1, -0.11, -0.1);
  setFov(camera, 34);
  const r = lying ? 13.4 : 17;
  camera.position.set(x + Math.cos(angle) * r, y + high, z + Math.sin(angle) * r);
  camera.lookAt(x, y + 0.7, z);
}

/** Stands in one place and looks at a point; both glide, so the caller moves them. `right` and `down` move the middle of the picture by shares of the screen. */
export function gaze(eye: Vector3, at: Vector3, fov: number, right = -0.11, down = -0.1): void {
  makeRoom(1, right, down);
  setFov(camera, fov);
  camera.position.copy(eye);
  camera.lookAt(at);
}

export function leaveOrbit(): void {
  camera.clearViewOffset();
}
