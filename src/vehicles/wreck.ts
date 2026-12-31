import { Euler, Group, Mesh, Object3D, Quaternion, Vector3 } from 'three';
import { sound } from '../audio/sounds';
import { clamp } from '../core/math';
import { scene } from '../core/renderer';
import type { Racer } from '../core/types';
import { lift } from '../maps/stunts';
import { follow, routeInfo } from '../maps/track';
import type { CarModel } from './model';
import { halvesOf } from './roof';

// A car that falls to pieces: its wheels roll away, the roof and whatever is mounted on the car fly off. It is only a picture, the
// race knows nothing of it. The parts are those of the model itself, so later they can jump back onto their places.
const GRAVITY = 30;
const [BOUNCE, WHEEL_BOUNCE] = [0.42, 0.62];
const [SLIDES_ON, ROLLS_ON] = [0.25, 0.8]; // share of the speed left after a second on the ground
const DRAG = 0.55; // and after a second in the air
const DEEP = 9; // metres under the road where a part is lost

interface Part {
  it: Object3D;
  home: Object3D; // where it belongs, and its place there
  at: Vector3; turned: Quaternion; size: Vector3;
  low: number; // metres from its middle to the ground when it lies there
  wheel: number; // its radius, 0 for everything else
  x: number; y: number; z: number; // on the flat road of the race
  vx: number; vy: number; vz: number;
  pose: Quaternion;
  axis: Vector3; spin: number;
  sample: number; route: number; along: number;
}
interface Roof { it: Group; low: number; guests: Object3D[] } // everybody who sits on it flies with it: a penguin, a monkey, a hat
export interface Wreck { parts: Part[]; whole: [Mesh, Mesh['geometry']][]; roof: Roof | null; from: { at: Vector3; pose: Quaternion }[] | null }

const some = (from: number, to: number): number => from + Math.random() * (to - from);

function liftRoof({ body, fixed }: CarModel, whole: Wreck['whole']): Roof | null {
  const inside = new Group();
  body.updateMatrixWorld(true);
  const back = body.matrixWorld.clone().invert();
  const middle = new Vector3();
  let low = 0;
  body.traverse((o) => {
    const halves = o instanceof Mesh ? halvesOf(o.geometry) : undefined;
    if (!(o instanceof Mesh) || !halves) return;
    whole.push([o, o.geometry]);
    o.geometry = halves.hull;
    if (!halves.roof || !o.visible) return; // of the two versions the one that is seen
    const roof = new Mesh(halves.roof, o.material);
    roof.castShadow = o.castShadow;
    roof.applyMatrix4(back.clone().multiply(o.matrixWorld));
    inside.add(roof);
    if (low) return;
    halves.roof.boundingBox?.getCenter(middle);
    low = (halves.roof.boundingBox?.getSize(new Vector3()).y ?? 1) * 0.42;
  });
  if (!low) return null;
  const guests = body.children.filter((o) => !fixed.has(o));
  guests.forEach((guest) => inside.add(guest));
  inside.position.copy(middle).negate();
  const it = new Group();
  it.position.copy(middle);
  it.add(inside);
  body.add(it);
  return { it, low, guests };
}

/** Takes the car apart. `speed` is how fast it was, `force` how hard it was hit. */
export function shatter(model: CarModel, car: Racer, speed: number, force: number): Wreck {
  const wreck: Wreck = { parts: [], whole: [], roof: null, from: null };
  const { root } = model;
  // On the flat road first, `fly` brings everything to its real place.
  root.position.set(car.x, car.y + 0.02, car.z);
  root.rotation.set(0, car.heading, 0);
  root.scale.setScalar(1);
  const roof = (wreck.roof = liftRoof(model, wreck.whole));
  root.updateMatrixWorld(true);
  const [fx, fz] = [Math.cos(car.heading), -Math.sin(car.heading)];
  const loose = [
    ...model.wheels.map(({ turn, radius }) => ({ it: turn as Object3D, low: radius, wheel: radius, up: some(6, 11), aside: some(5, 9), along: some(0.5, 0.82) })),
    ...(roof ? [{ it: roof.it as Object3D, low: roof.low, wheel: 0, up: some(13, 16), aside: some(-2.5, 2.5), along: some(0.58, 0.7) }] : []),
    ...model.moving.map(({ part }) => ({ it: part as Object3D, low: 0.25, wheel: 0, up: some(9, 15), aside: some(3, 7), along: some(0.35, 0.7) })),
  ];
  for (const { it, low, wheel, up, aside, along } of loose) {
    const home = it.parent;
    if (!home) continue;
    const seat = { at: it.position.clone(), turned: it.quaternion.clone(), size: it.scale.clone() };
    const flat = it.getWorldPosition(new Vector3());
    // Away from the middle of the car, to the side on which it sits.
    const side = Math.sign((flat.x - car.x) * -fz + (flat.z - car.z) * fx) || (Math.random() < 0.5 ? -1 : 1);
    const ahead = speed * along + some(-3, 3) * force;
    wreck.parts.push({
      it, home, ...seat, low, wheel, x: flat.x, y: flat.y, z: flat.z,
      vx: fx * ahead - fz * side * aside * force, vy: up * force, vz: fz * ahead + fx * side * aside * force,
      pose: it.getWorldQuaternion(new Quaternion()),
      axis: new Vector3(some(-1, 1), some(-0.4, 0.4), some(-1, 1)).normalize(), spin: some(6, 12) * (Math.random() < 0.5 ? -1 : 1),
      sample: car.sample, route: car.route, along: car.progress,
    });
    scene.add(it);
  }
  return wreck;
}

const turning = new Quaternion();
const upright = new Euler(0, 0, 0, 'YXZ');
function step(part: Part, dt: number): void {
  part.vy -= GRAVITY * dt;
  part.vx *= DRAG ** dt;
  part.vz *= DRAG ** dt;
  part.x += part.vx * dt;
  part.y += part.vy * dt;
  part.z += part.vz * dt;
  const spot = follow(part.x, part.z, part.sample, part.route);
  const { sample, route, along, offset, tx, tz } = spot;
  Object.assign(part, { sample, route, along });
  // The bumper throws it back onto the road.
  const out = (part.vz * tx - part.vx * tz) * Math.sign(offset);
  if (out > 0 && Math.abs(offset) > routeInfo(route).half - 0.6) {
    part.vx += tz * out * 1.6 * Math.sign(offset);
    part.vz -= tx * out * 1.6 * Math.sign(offset);
  }
  const floor = spot.y + part.low;
  if (part.y < floor && spot.solid && part.y > floor - 3) {
    part.y = floor;
    const hard = part.vy < -4;
    if (hard && !part.wheel) sound('land', part);
    part.vy = hard ? -part.vy * (part.wheel ? WHEEL_BOUNCE : BOUNCE) : 0;
    const left = (part.wheel ? ROLLS_ON : SLIDES_ON) ** dt * (hard && !part.wheel ? 0.8 : 1);
    part.vx *= left;
    part.vz *= left;
    part.spin *= hard ? 0.6 : 0.02 ** dt;
  }
  part.it.visible = part.y > floor - DEEP;
  if (part.wheel) { // it stays more or less upright, looks where it rolls and wobbles
    const fast = Math.hypot(part.vx, part.vz);
    upright.set(Math.sin(part.x + part.z) * 0.35 + part.spin * 0.03, fast > 1 ? Math.atan2(-part.vz, part.vx) : 0, 0);
    part.pose.slerp(turning.setFromEuler(upright), clamp(dt * 9, 0, 1));
    part.it.traverse((o) => void (o.name === 'spin' && o.rotateZ((-fast * dt) / part.wheel)));
  } else part.pose.premultiply(turning.setFromAxisAngle(part.axis, part.spin * dt));
}

export function fly({ parts }: Wreck, dt: number): void {
  for (const part of parts) {
    step(part, dt);
    part.it.position.set(part.x, part.y, part.z);
    part.it.quaternion.copy(part.pose);
    lift(part.it, part.along, part.route);
  }
}

const [target, facing, large] = [new Vector3(), new Quaternion(), new Vector3()];
/** All parts jump back: 0 where they lie, 1 on the car. The model has to stand at its place already. */
export function gather(wreck: Wreck, share: number): void {
  wreck.from ??= wreck.parts.map(({ it }) => ({ at: it.position.clone(), pose: it.quaternion.clone() }));
  const k = share * share * (3 - 2 * share);
  wreck.parts.forEach(({ it, home, at, turned }, i) => {
    const from = wreck.from?.[i];
    if (!from) return;
    home.updateWorldMatrix(true, false);
    home.matrixWorld.decompose(target, facing, large);
    target.copy(at).applyMatrix4(home.matrixWorld);
    it.visible = true;
    it.position.lerpVectors(from.at, target, k);
    it.position.y += Math.sin(k * Math.PI) * 1.6;
    it.quaternion.copy(from.pose).slerp(facing.multiply(turned), k);
  });
}

/** Everything is where it was before. */
export function mend({ body }: CarModel, { parts, whole, roof }: Wreck): void {
  whole.forEach(([mesh, shape]) => (mesh.geometry = shape));
  for (const { it, home, at, turned, size } of parts) {
    it.removeFromParent();
    if (it === roof?.it) { // a part of the body again
      const inside = roof.it.children[0];
      roof.guests.forEach((guest) => guest.parent === inside && body.add(guest)); // some have left in the meantime
      continue;
    }
    home.add(it);
    it.visible = true;
    it.position.copy(at);
    it.quaternion.copy(turned);
    it.scale.copy(size);
  }
}
