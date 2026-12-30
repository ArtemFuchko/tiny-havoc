import * as THREE from 'three';
import { damp } from '../core/math';
import { loadProps, put, spot, type PropName, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';
import { BUILDS, type Animal } from './builds';
import { shape, shapeOf, type Pose, type Shape } from './poses';

// A golden animal as a figure that can stand, hop, wave, race in its own way, ride on a roof and dive into the ground: a body with a head, arms, legs and something that flies behind it. +x is the front.
const BLINK = { every: 3.3, takes: 0.13 }; // seconds
const ROLLS = 17; // radians per second of the tyre he runs on

export interface Figure { root: THREE.Group; pose: Pose; since: number; act: (pose: Pose) => void; update: (dt: number, push?: number, turn?: number) => void; dispose: () => void }

let props: Props | null = null;
const here = new Set<Animal>();
/** Asks for its files; `true` when they are here. */
export async function fetchFigure(animal: Animal): Promise<boolean> {
  try {
    props = await loadProps([animal]);
  } catch {
    return false; // no connection: the race goes on without it
  }
  here.add(animal);
  return true;
}
/** Gold is seen from far away, also in the shade and at night. */
function shine(paint: THREE.MeshStandardMaterial): void {
  if (paint.emissiveMap) return;
  paint.emissiveMap = paint.map;
  paint.emissive.set('#ffd870').multiplyScalar(0.16);
  paint.envMapIntensity = 1.1;
  paint.needsUpdate = true;
}
export const figureReady = (animal: Animal): boolean => here.has(animal);
/** One piece of him, or of his footprints, as many copies as asked for; `light` has fewer triangles. */
export function part(name: PropName, copies = 1, light = false): THREE.Group {
  const group = new THREE.Group();
  within(group, () => {
    const meshes = props ? put(props, name, Array.from({ length: copies }, () => spot(0, 0, 0, 1)), light) : [];
    for (const { material, userData } of meshes) if (!userData.glows) shine(material as THREE.MeshStandardMaterial);
  });
  return group;
}

/** A joint on the body with a piece hanging on it; `side` -1 or 1 stands it on that side, mirrored. */
function joint(body: THREE.Object3D, piece: THREE.Object3D, at: { x: number; y: number; z: number }, side = 0): THREE.Group {
  const turning = new THREE.Group();
  turning.position.set(at.x, at.y, side ? at.z * side : at.z);
  if (side > 0) piece.scale.z = -1;
  turning.add(piece);
  body.add(turning);
  return turning;
}

/** `size` 1 is 2.6 m high. His files have to be here. `light`: one of many. */
export function createFigure(animal: Animal, size: number, light = false): Figure {
  const build = BUILDS[animal];
  const [root, body, skull] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  root.add(body);
  const show = (name: PropName): THREE.Group => part(name, 1, light);
  body.add(show(animal));
  const { face, arm, leg, tail, tool, tyre, leaf } = build;
  const [bold, happy] = [show(face.bold), show(face.happy)];
  skull.add(show(face.head), bold, happy);
  skull.position.y = build.neck - build.turns;
  const head = joint(body, skull, { x: 0, y: build.turns, z: 0 });
  const pair = ({ piece, at }: typeof arm | typeof leg): [THREE.Group, THREE.Group] => [joint(body, show(piece), at, -1), joint(body, show(piece), at, 1)];
  const [arms, legs] = [pair(arm), pair(leg)];
  const flag = joint(body, show(build.flag.piece), build.flag.at);
  const rear = tail && joint(body, show(tail.piece), tail.at);
  const held = tool && joint(arms[1].children[0] as THREE.Group, show(tool.piece), tool.at);
  const under = tyre ?? leaf;
  const ride = under && show(under.piece); // what he races on
  if (ride) root.add(ride);
  body.rotation.order = head.rotation.order = 'YXZ';
  root.scale.setScalar(size);
  const now = shape({});
  let fresh = true;
  let blinks = Math.random() * BLINK.every;
  const figure: Figure = {
    root, pose: 'stand', since: 0,
    act: (pose) => {
      if (figure.pose !== pose) [figure.pose, figure.since] = [pose, 0];
    },
    update: (dt, push = 0, turn = 0) => {
      figure.since += dt;
      blinks = (blinks + dt) % BLINK.every;
      const { pose, since: t } = figure;
      const wanted = shapeOf(pose, t, push, turn, { tyre: tyre?.radius, leaf: leaf?.high });
      const share = fresh || pose === 'dive' ? 1 : damp(pose === 'flop' ? 9 : 16, dt);
      fresh = false;
      for (const key of Object.keys(now) as (keyof Shape)[]) now[key] += (wanted[key] - now[key]) * share;
      body.position.set(now.x, now.y, 0);
      body.rotation.set(now.roll, now.yaw, -now.lean);
      body.scale.set(1 + now.squash * 0.5, 1 - now.squash, 1 + now.squash * 0.5);
      head.rotation.set(-now.roll * 0.5, now.look, now.nod);
      happy.visible = now.joy > 0.5 || blinks < BLINK.takes;
      bold.visible = !happy.visible;
      // The left arm is at -z. Raised arms swing outwards.
      arms[0].rotation.set(arm.hangs + now.left, 0, now.back + now.stride * 0.8);
      arms[1].rotation.set(-arm.hangs - now.right, 0, now.back - now.stride * 0.8);
      legs.forEach((foot, i) => {
        const [side, kick] = [i ? 1 : -1, i ? now.kick : 0];
        foot.position.set(leg.at.x + kick * 0.42, leg.at.y + Math.max(0, now.step * side) * 0.2 + kick * 0.3, leg.at.z * side);
        foot.rotation.set(0, -side * leg.spread, kick * 1.05 - now.paddle + now.stride * side * leg.swings);
      });
      flag.rotation.set(Math.sin(t * 9.5) * now.flutter * 0.5, Math.sin(t * 14) * now.flutter * 0.6, now.flag * 0.9 + Math.sin(t * 17) * now.flutter * 0.4);
      rear?.rotation.set(-now.roll * 0.6, Math.sin(t * 2.7) * 0.16 + now.look * 0.4, now.lean * 0.5 + Math.sin(t * 3.9) * 0.07 + now.stride * 0.05);
      if (held) held.visible = pose === 'wave' || pose === 'hop';
      if (!ride) return;
      ride.visible = pose === 'slide' || pose === 'flop';
      if (tyre) {
        ride.position.set(0, tyre.radius, 0);
        if (pose === 'slide') ride.rotation.z -= ROLLS * dt;
        ride.rotation.x = turn * 0.12;
      } else {
        ride.position.set(0, Math.abs(Math.sin(t * 5)) * 0.05, 0);
        ride.rotation.set(turn * 0.24 + Math.sin(t * 2.3) * 0.07, 0, 0.03 + Math.sin(t * 3.7) * 0.03);
      }
    },
    dispose: () => {
      root.removeFromParent();
      empty(root);
    },
  };
  figure.update(0);
  return figure;
}
